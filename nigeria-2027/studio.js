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
        caps = makeCaps(text, dur, ((window.VO_WORDS || {})[video.id] || [])[si]);
        const c = document.createElement('div'); c.className = 'cap'; el.appendChild(c); caps.el = c;
      }
      scenes.push({ el, start: total, dur, mood: s.mood || video.mood || '', anims, caps,
        nx: el.classList.contains('nx') ? nxParts(el, dur) : null,
        kb: [...el.querySelectorAll('.kb')], flips: [...el.querySelectorAll('.flip')] });
      total += dur;
      const b = document.createElement('div'); b.appendChild(document.createElement('i')); barsEl.appendChild(b);
    });
    window.__duration = total;
    window.__fitted = Promise.all(waits);
    seek(0);
  }

  // Last-48-hours look: a scene is a run of full-screen shots that cut on the narrator's words (data-say).
  // Articles start on the headline, scroll to the quoted line and highlight it; [data-in] parts slide in one after another.
  function nxParts(el, dur) {
    const shots = [...el.querySelectorAll('.shot')].map((n, i) => ({ n, t: i ? +(n.dataset.t || 0) : 0 }));
    shots.forEach((o, i) => {
      o.end = shots[i + 1] ? shots[i + 1].t : dur;
      o.push = [...o.n.querySelectorAll('.pic:not(.still) img,.half img')];
      o.ins = [...o.n.querySelectorAll('[data-in]')].map(n => ({ n, kind: n.dataset.in, t: n.dataset.t !== undefined ? +n.dataset.t : o.t + .05 + (+n.dataset.i || 0) * .17 }));
      const pg = o.n.querySelector('.pg'); // a captured page: slides up, then the key line is highlighted
      if (pg) { o.pg = pg; o.mk = [...pg.querySelectorAll('.mk')]; o.hl = Math.max(o.t + .15, +(pg.dataset.t || o.t + .9)); o.hlD = Math.min(1.3, Math.max(.45, (o.end - o.hl) * .6)); return; }
      const col = o.n.querySelector('.col'); if (!col) return;
      const mk = [...col.querySelectorAll('.mk')], par = col.querySelector('.par');
      o.col = col; o.mk = mk; o.hl = Math.max(o.t + .15, +(col.dataset.t || o.t + 1.1)); o.hlD = Math.min(1.7, Math.max(.45, (o.end - o.hl) * .6));
      const y = mk.map(m => parseFloat(m.style.top) / 100 * par.offsetHeight), h = mk.length ? parseFloat(mk[0].style.height) / 100 * par.offsetHeight : 0;
      const mid = mk.length ? par.offsetTop + (y[0] + y[y.length - 1] + h) / 2 : 0, all = par ? par.offsetTop + par.offsetHeight : 0;
      const less = 944 - col.parentNode.clientHeight; // a shorter page (headline under it) scrolls sooner
      o.scroll = all < 760 - less ? 0 : Math.max(0, Math.min(mid - 330 + less * .4, all - 480 + less));
    });
    return shots;
  }
  function drawNx(shots, lt) {
    let i = 0; shots.forEach((o, j) => { if (lt >= o.t) i = j; });
    shots.forEach((o, j) => {
      o.n.style.visibility = j === i ? 'inherit' : 'hidden'; if (j !== i) return;
      const x = lt - o.t, k = clamp(x / Math.max(1.2, o.end - o.t)), punch = .1 * (1 - eOut(clamp(x / .3))), dir = j % 2 ? 1 : -1;
      o.push.forEach(m => { m.style.transform = `scale(${(1.04 + .08 * k + punch).toFixed(4)}) translateX(${(dir * 1.4 * (k - .5)).toFixed(2)}%)`; });
      o.ins.forEach(q => {
        const e = eOut(clamp((lt - q.t) / .42)), v = lt >= q.t ? 1 : 0, r = q.n.dataset.r ? ` rotate(${q.n.dataset.r}deg)` : '';
        q.n.style.opacity = q.kind === 'up' ? e * v : v;
        q.n.style.transform = (q.kind === 'left' ? `translateX(${(e - 1) * 1100}px)` : q.kind === 'right' ? `translateX(${(1 - e) * 1100}px)` : q.kind === 'drop' ? `translateY(${(1 - e) * 900}px)` : `translateY(${(1 - e) * 60}px)`) + r;
      });
      if (o.pg) o.pg.style.transform = `translateY(${((1 - eOut(clamp(x / .35))) * 420).toFixed(1)}px) scale(${(1 + .035 * k).toFixed(4)})`;
      if (o.col) {
        const g = eInOut(clamp((lt - (o.hl - .55)) / .5)), z = 1 + .05 * g + .02 * k;
        o.col.style.transform = `translateY(${(-o.scroll * g + (1 - eOut(clamp(x / .35))) * 420).toFixed(1)}px) scale(${z.toFixed(4)})`;
      }
      if (o.mk) {
        const W = o.mk.map(m => parseFloat(m.style.width)), tot = W.reduce((a, b) => a + b, 0) || 1; let done = eInOut(clamp((lt - o.hl) / o.hlD)) * tot;
        o.mk.forEach((m, q) => { m.style.transform = `scaleX(${clamp(done / W[q]).toFixed(4)})`; done -= W[q]; });
      }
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
  function makeCaps(text, dur, times) {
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
      const brk = /[.!?,;:…"”]$/.test(words[i]) || cur.length >= 3 || len >= 16 || pause;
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
      s.anims.forEach(o => applyAnim(o, lt - o.t));
      if (s.nx) drawNx(s.nx, lt);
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
    soft: scenes.flatMap(s => (s.nx || []).slice(1).filter(o => o.t > 0 && /\b(art|stack|bands)\b/.test(o.n.className)).map(o => s.start + o.t)),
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
