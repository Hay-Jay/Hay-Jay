/* Naija 2027 Studio: deterministic, time-driven 9:16 motion graphics.
   Every frame is a pure function of time t, so the renderer can step
   frame by frame and the preview can scrub freely. */
(function () {
  const qs = new URLSearchParams(location.search);
  const stage = document.getElementById('stage');
  const scenesEl = document.getElementById('scenes');
  const barsEl = document.getElementById('bars');
  const blobs = [...document.querySelectorAll('.blob')];
  const flash = Object.assign(document.createElement('div'), { className: 'flash' });
  stage.appendChild(flash);
  const render = qs.has('render');
  if (render) document.body.classList.add('render');
  document.getElementById('handle').textContent = qs.get('handle') || window.HANDLE || '#Nigeria2027';

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const eOut = k => 1 - Math.pow(1 - k, 3);
  const eInOut = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const eBack = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const fmt = (v, dec, pre, suf) => pre + Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;

  let video, scenes = [], total = 0;

  function build(id, durs) {
    video = VIDEOS.find(v => v.id === id) || VIDEOS[0];
    durs = durs || (window.VO_TIMING || {})[video.id] || [];
    scenesEl.innerHTML = ''; barsEl.innerHTML = '';
    scenes = []; total = 0;
    const waits = [];
    video.scenes.forEach((s, si) => {
      const dur = durs[si] || s.dur;
      const el = document.createElement('section');
      el.className = 'scene ' + (s.cls || '');
      el.innerHTML = s.html;
      scenesEl.appendChild(el);
      waits.push(...fitScene(el));
      // data-say="phrase": the element appears when the narrator says those words (falls back to an estimate without word times).
      const said = [...el.querySelectorAll('[data-say]')];
      if (said.length) {
        const l0 = ((window.NARRATION || {})[video.id] || [])[si], tx = (Array.isArray(l0) ? l0[1] : l0) || '';
        const tw = makeCaps(tx, dur, ((window.VO_WORDS || {})[video.id] || [])[si]).timed.map(o => ({ k: sayKey(o.w), at: o.at }));
        said.forEach(n => {
          const want = n.dataset.say.split(/\s+/).map(sayKey).filter(Boolean);
          const at = tw.findIndex((_, i) => want.every((k, j) => tw[i + j] && tw[i + j].k === k));
          if (at < 0) console.error(`data-say not in narration: ${video.id} scene ${si + 1}: "${n.dataset.say}"`);
          else n.dataset.t = Math.max(0, tw[at].at - .15).toFixed(2);
        });
      }
      const anims = [...el.querySelectorAll('[data-a]')].map(n => ({
        n, a: n.dataset.a, t: +(n.dataset.t || 0),
        d: +(n.dataset.d || ({ count: 1.4, bar: 1.2, pillar: 1.3, ring: 1.6, people: 1.6, type: 1.0 }[n.dataset.a] || .6)),
        text: n.textContent,
        dots: n.dataset.a === 'people' ? [...n.children] : null,
      }));
      // Spoken-word captions (news briefs): cap:true uses the scene's narration line, a string shows that text instead.
      // Timing is spread over the line by word length, with pauses at punctuation, between the narration lead-in and tail.
      let caps = null;
      if (s.cap) {
        const line = ((window.NARRATION || {})[video.id] || [])[si];
        const text = typeof s.cap === 'string' ? s.cap : (Array.isArray(line) ? line[1] : line) || '';
        caps = makeCaps(text, dur, ((window.VO_WORDS || {})[video.id] || [])[si], /\bd48\b/.test(s.cls || ''));
        const c = document.createElement('div'); c.className = 'cap'; el.appendChild(c); caps.el = c;
      }
      scenes.push({ el, start: total, dur, mood: s.mood || video.mood || '', anims, caps,
        d48: el.classList.contains('d48') ? d48Parts(el, dur) : null,
        kb: [...el.querySelectorAll('.kb')], flips: [...el.querySelectorAll('.flip')] });
      total += dur;
      const b = document.createElement('div'); b.appendChild(document.createElement('i')); barsEl.appendChild(b);
    });
    window.__duration = total;
    waits.push(...waits48); waits48 = [];
    window.__fitted = Promise.all(waits);
    seek(0);
  }

  // 48 Hours look: the yellow body slides (closed = covers the screen, open = photo showing) and the shots cut on the narration.
  let waits48 = [];
  function d48Parts(el, dur) {
    const body = el.querySelector('.d-body'), at = n => (n && n.dataset.t !== undefined ? +n.dataset.t : null);
    const shots = [...el.querySelectorAll('.shot')].map((n, i) => ({ n, t: i ? +(n.dataset.t || 0) : 0 }));
    const close = el.querySelector('.d-close'), card = el.querySelector('.d-card:not(.fix)');
    // The title fills the card: grow it until it would touch the captions or the right edge.
    if (card) waits48.push(document.fonts.load('800 200px Bricolage').then(() => { for (let f = 340; f > 120; f -= 4) { card.style.fontSize = f + 'px'; if (card.scrollHeight <= 990 && card.scrollWidth <= 920) break; } }));
    const openAt = el.querySelector('.d-open');
    return { body, shots, card: [...el.querySelectorAll('.d-card,.d-src')], open: openAt ? at(openAt) : +(body.dataset.open ?? 1.7), close: close ? at(close) : body.dataset.close !== undefined ? +body.dataset.close : dur - .28 };
  }
  const SEAM = 1250;
  function drawD48(d, lt) {
    let p = d.open < 0 ? 1 : eInOut(clamp((lt - d.open) / .45));
    if (lt > d.close) p = Math.min(p, 1 - eInOut(clamp((lt - d.close) / .26)));
    d.body.style.transform = `translateY(${(p * SEAM).toFixed(1)}px)`;
    d.card.forEach(n => { n.style.opacity = clamp(1 - p / .3); });
    let i = 0; d.shots.forEach((o, j) => { if (lt >= o.t) i = j; });
    d.shots.forEach((o, j) => {
      o.n.style.visibility = j === i ? 'inherit' : 'hidden';
      if (j !== i) return;
      const end = d.shots[j + 1] ? d.shots[j + 1].t : d.close + .3, k = clamp((lt - o.t) / Math.max(.5, end - o.t)), punch = j ? .09 * (1 - eOut(clamp((lt - o.t) / .26))) : 0;
      const m = o.n.firstElementChild, dx = (j % 2 ? 1 : -1) * +(o.n.dataset.kx || 1);
      if (m) m.style.transform = `scale(${(1.03 + .07 * k + punch).toFixed(4)}) translateX(${(dx * 1.3 * k).toFixed(2)}%)`;
    });
  }

  // Keep every scene inside the TikTok/Reels safe zone: wrap its content (not full-bleed
  // backgrounds) and scale it down if it is taller or wider than the safe area.
  function fitScene(el) {
    const fit = document.createElement('div'); fit.className = 'fit';
    el.style.visibility = 'visible';
    [...el.children].forEach(c => { if (!/absolute|fixed/.test(getComputedStyle(c).position)) fit.appendChild(c); });
    el.appendChild(fit);
    el.style.visibility = '';
    const refit = () => {
      // Measure with counters showing their final (widest) value.
      const counters = [...fit.querySelectorAll('[data-a="count"]')].map(n => [n, n.textContent]);
      counters.forEach(([n]) => { n.textContent = fmt(+n.dataset.to, +(n.dataset.dec || 0), n.dataset.pre || '', n.dataset.suf || ''); });
      const cs = getComputedStyle(el);
      const availH = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const availW = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const k = Math.min(1, availH / fit.scrollHeight, availW / fit.scrollWidth);
      const wide = fit.scrollWidth > availW + 2;
      fit.style.transformOrigin = `${wide ? '0' : '50%'} ${el.classList.contains('hero') ? '100%' : '50%'}`;
      fit.style.transform = k < 0.995 ? `scale(${k.toFixed(3)})` : '';
      counters.forEach(([n, txt]) => { n.textContent = txt; });
    };
    refit();
    // Images change the height once they load, so fit again then (the renderer waits on __fitted).
    return [...fit.querySelectorAll('img')].filter(i => !i.complete).map(i => new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }).then(refit));
  }

  const sayKey = w => w.toLowerCase().replace(/[^\p{L}\p{N}₦%$]/gu, '');
  function makeCaps(text, dur, times, wide) {
    const words = text.replace(/\.\.\./g, '…').split(/\s+/).filter(Boolean);
    // Exact word times from the voice engine when we have them (clip starts 0.25s into the scene).
    const exact = Array.isArray(times) && times.length === words.length + 1;
    const weight = w => w.replace(/[^\p{L}\p{N}₦%$]/gu, '').length + 1.5 + (/[…]$/.test(w) ? 9 : /[.!?]["”']?$/.test(w) ? 6 : /[,;:]$/.test(w) ? 3 : 0);
    const total = words.reduce((a, w) => a + weight(w), 0) || 1;
    const t0 = 0.32, t1 = Math.max(t0 + .5, dur - 0.62);
    let acc = 0;
    const timed = words.map((w, i) => { const at = exact ? .25 + times[i] : t0 + (acc / total) * (t1 - t0); acc += weight(w); return { w: w.replace(/…$/, ''), at }; });
    // Group into chunks of up to 3 words / ~16 letters, breaking after punctuation.
    const chunks = []; let cur = [];
    timed.forEach((o, i) => {
      cur.push(o);
      const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
      const pause = exact && i + 1 < timed.length && timed[i + 1].at - o.at > .75;
      const brk = /[.!?,;:…"”]$/.test(words[i]) || cur.length >= (wide ? 6 : 3) || len >= (wide ? 30 : 16) || pause;
      if (brk) { chunks.push(cur); cur = []; }
    });
    if (cur.length) chunks.push(cur);
    return { timed, chunks: chunks.map(ws => ({ ws, at: ws[0].at })), end: exact ? .25 + times[words.length] + .3 : t1 + .35, idx: -1 };
  }

  function drawCaps(c, lt) {
    let i = -1;
    for (let j = 0; j < c.chunks.length; j++) if (lt >= c.chunks[j].at - .04) i = j;
    if (lt > c.end) i = -1;
    if (i !== c.idx) {
      c.idx = i;
      c.el.innerHTML = i < 0 ? '' : c.chunks[i].ws.map(o => `<span>${o.w.replace(/[<>&]/g, '')}</span>`).join(' ');
    }
    if (i < 0) return;
    const ch = c.chunks[i], k = clamp((lt - ch.at) / .14);
    c.el.style.transform = `scale(${(.86 + .14 * eBack(k)).toFixed(3)})`;
    [...c.el.children].forEach((sp, j) => sp.classList.toggle('said', lt >= ch.ws[j].at - .04));
    [...c.el.children].forEach((sp, j) => sp.classList.toggle('on', lt >= ch.ws[j].at - .04 && (j === ch.ws.length - 1 || lt < ch.ws[j + 1].at - .04)));
  }

  function applyAnim(o, lt) {
    const { n, a, d } = o;
    const k = clamp(lt / d), e = eOut(k);
    const vis = lt >= 0 ? 1 : 0;
    switch (a) {
      case 'up': n.style.opacity = e * vis; n.style.transform = `translateY(${(1 - e) * 90}px)`; break;
      case 'down': n.style.opacity = e * vis; n.style.transform = `translateY(${(e - 1) * 90}px)`; break;
      case 'left': n.style.opacity = e * vis; n.style.transform = `translateX(${(1 - e) * -140}px)`; break;
      case 'right': n.style.opacity = e * vis; n.style.transform = `translateX(${(1 - e) * 140}px)`; break;
      case 'fade': n.style.opacity = e * vis; break;
      case 'pop': { const b = lt < 0 ? 0 : eBack(k); n.style.opacity = clamp(k * 2) * vis; n.style.transform = `scale(${.55 + .45 * b})`; break; }
      case 'stamp': { const s = lt < 0 ? 2.4 : 2.4 - 1.4 * eBack(k); n.style.opacity = clamp(k * 3) * vis; n.style.transform = `rotate(-6deg) scale(${s})`; break; }
      case 'zoom': { n.style.opacity = clamp(k * 2) * vis; n.style.transform = `scale(${1.12 - .12 * eInOut(clamp(lt / 6))})`; break; }
      case 'bar': n.style.width = (e * +n.dataset.w) + '%'; break;
      case 'hl': n.style.backgroundSize = (e * 100).toFixed(1) + '% 100%'; break; // highlighter sweep (works across wrapped lines)
      case 'pillar': n.style.height = (e * +n.dataset.h) + '%'; break;
      case 'ring': { const p = +n.dataset.p, r = +n.getAttribute('r'), C = 2 * Math.PI * r; n.style.strokeDasharray = C; n.style.strokeDashoffset = C * (1 - e * p / 100); break; }
      case 'people': { const want = Math.round(eInOut(k) * +n.dataset.n); o.dots.forEach((dot, i) => dot.classList.toggle('on', i < want)); break; }
      case 'count': {
        const from = +(n.dataset.from || 0), to = +n.dataset.to, dec = +(n.dataset.dec || 0);
        n.textContent = fmt(from + (to - from) * eOut(k), dec, n.dataset.pre || '', n.dataset.suf || '');
        break;
      }
      case 'type': { const s = o.text; n.textContent = s.slice(0, Math.round(s.length * k)); n.style.opacity = vis; break; }
    }
  }

  function seek(t) {
    t = clamp(t, 0, total - 1e-4);
    let idx = scenes.findIndex(s => t < s.start + s.dur); if (idx < 0) idx = scenes.length - 1;
    scenes.forEach((s, i) => {
      const on = i === idx;
      s.el.classList.toggle('on', on);
      const fill = barsEl.children[i].firstChild;
      fill.style.width = (i < idx ? 100 : i > idx ? 0 : clamp((t - s.start) / s.dur) * 100) + '%';
      if (!on) return;
      const lt = t - s.start;
      // Short-form editing: punch-in on every cut, a slow push-in while the scene holds,
      // and a quick flash between scenes, so the frame never sits still.
      const kin = eOut(clamp(lt / .35));
      const last = i === scenes.length - 1;
      const kout = last ? 0 : eInOut(clamp((lt - (s.dur - .25)) / .25));
      s.el.style.opacity = clamp(lt / .12) * (1 - kout);
      s.el.style.transform = `scale(${((1 + .08 * (1 - kin)) * (1 + .02 * clamp(lt / s.dur)) * (1 - kout * .05)).toFixed(4)})`;
      flash.style.opacity = i ? (.3 * (1 - clamp(lt / .22))).toFixed(3) : 0;
      if (s.d48) { s.el.style.opacity = 1; s.el.style.transform = 'none'; flash.style.opacity = 0; drawD48(s.d48, lt); }
      s.anims.forEach(o => applyAnim(o, lt - o.t));
      // Real footage as a JPEG sequence (assets/footage/<name>/0001.jpg…), stepped frame by frame so renders stay exact.
      s.el.querySelectorAll('.seq').forEach(q => {
        const n = +q.dataset.n, f = Math.min(n - 1, Math.max(0, Math.floor(((+q.dataset.off || 0) + lt * (+q.dataset.rate || 1)) * 30)));
        const img = q.firstElementChild, src = q.dataset.src + String(f + 1).padStart(4, '0') + '.jpg';
        if (img.dataset.f !== src) { img.dataset.f = src; img.src = src; }
      });
      // Photo motion (Ken Burns): a slow push-in and drift across the whole scene. data-kx = drift direction (-1, 0, 1).
      s.kb.forEach(n => {
        const p = clamp(lt / s.dur), dx = +(n.dataset.kx || 0);
        n.style.transform = `scale(${(1.04 + .13 * p).toFixed(4)}) translateX(${(dx * 2.6 * p).toFixed(2)}%)`;
      });
      // Fast photo montage: show the children one after another, data-step seconds each.
      s.flips.forEach(n => {
        const step = +(n.dataset.step || .45), kids = n.children, on = Math.floor(lt / step) % kids.length;
        for (let j = 0; j < kids.length; j++) kids[j].style.opacity = j === on ? 1 : 0;
      });
      if (s.caps) drawCaps(s.caps, lt);
      stage.classList.toggle('mood-red', s.mood === 'red');
    });
    blobs.forEach((b, i) => {
      const p = t * (.25 + i * .07);
      b.style.transform = `translate(${Math.sin(p + i * 2) * 140}px, ${Math.cos(p * .8 + i) * 120}px)`;
    });
    window.__t = t;
    return idx;
  }
  window.__seek = seek;
  window.__waitSeq = () => Promise.all([...document.querySelectorAll('.scene.on .seq img')].map(i => (i.complete && i.naturalWidth ? Promise.resolve() : i.decode()).catch(() => {})));
  window.__build = build;
  window.__scenes = () => scenes.map(s => ({ start: s.start, dur: s.dur }));
  // Sound-effect cue points for the renderer: a whoosh on each cut, a hit when a stamp lands.
  window.__sfx = () => ({
    cuts: scenes.slice(1).map(s => s.start),
    hits: scenes.flatMap(s => s.anims.filter(o => o.a === 'stamp').map(o => s.start + o.t)),
  });

  // ----- preview UI -----
  const pick = document.getElementById('pick');
  VIDEOS.forEach(v => { const o = document.createElement('option'); o.value = v.id; o.textContent = v.title; pick.appendChild(o); });
  const startId = qs.get('v') || VIDEOS[0].id;
  pick.value = startId;
  build(startId);

  function fit() {
    if (render) return;
    const w = innerWidth, h = innerHeight - 56;
    stage.style.transform = `scale(${Math.min(w / 1080, h / 1920)})`;
  }
  addEventListener('resize', fit); fit();

  if (render) { if (qs.has('t')) seek(+qs.get('t')); window.__ready = document.fonts.ready.then(() => true); return; }

  const playBtn = document.getElementById('play'), scrub = document.getElementById('scrub'), timeEl = document.getElementById('time');
  let playing = false, t0 = 0, base = 0, cur = 0;
  // narration in preview (files made by render.mjs in vo/<id>/NN.mp3)
  let audio = null, audioIdx = -1;
  function stopAudio() { if (audio) audio.pause(); audio = null; audioIdx = -1; }
  function syncAudio(idx, t) {
    if (!playing || !window.VO_TIMING) return;
    if (idx === audioIdx) return;
    stopAudio(); audioIdx = idx;
    const off = t - scenes[idx].start - .25;
    const a = new Audio(`vo/${video.id}/${String(idx + 1).padStart(2, '0')}.mp3`);
    audio = a;
    const go = () => { a.currentTime = Math.max(0, off); a.play().catch(() => {}); };
    if (off <= 0) setTimeout(() => { if (audio === a) a.play().catch(() => {}); }, -off * 1000); else a.addEventListener('loadedmetadata', go, { once: true });
  }
  function show(t) { cur = t; const idx = seek(t); syncAudio(idx, t); scrub.value = Math.round(t / total * 1000); timeEl.textContent = t.toFixed(1) + 's'; }
  function loop(now) {
    if (!playing) return;
    const t = base + (now - t0) / 1000;
    if (t >= total) { playing = false; playBtn.textContent = 'Play'; stopAudio(); show(total); return; }
    show(t); requestAnimationFrame(loop);
  }
  function play() { if (cur >= total - .05) cur = 0; playing = true; base = cur; t0 = performance.now(); playBtn.textContent = 'Pause'; requestAnimationFrame(loop); }
  playBtn.onclick = () => { if (playing) { playing = false; playBtn.textContent = 'Play'; stopAudio(); } else play(); };
  document.getElementById('restart').onclick = () => { stopAudio(); show(0); if (!playing) play(); else { base = 0; t0 = performance.now(); } };
  scrub.oninput = () => { playing = false; playBtn.textContent = 'Play'; stopAudio(); show(scrub.value / 1000 * total); };
  pick.onchange = () => { playing = false; playBtn.textContent = 'Play'; stopAudio(); build(pick.value); history.replaceState(null, '', '?v=' + pick.value); show(0); };
  document.fonts.ready.then(() => { show(0); if (qs.has('autoplay')) play(); });
})();
