// Injected into the site page: hides the site's own chrome and draws the ad's captions over the 3D street.
(() => {
  window.__portraitK = 1.45;   // frame the street closer for a tall video
  const css = `
  .top,.banner,.hud,.rail,.marquee,section,.cta-band,footer,.toast{display:none!important}
  .beats{visibility:hidden!important}
  .pin::before{opacity:.0!important}
  .tag.crew{font-size:30px!important;padding:8px 18px!important;border-radius:16px!important}
  #ad{position:fixed;inset:0;z-index:999;pointer-events:none;font-family:Archivo,sans-serif;color:#fff;overflow:hidden}
  #ad .cap{position:absolute;left:70px;right:150px;display:flex;flex-direction:column;align-items:flex-start;gap:14px}
  #ad .ln{display:inline-block;white-space:nowrap;font-stretch:122%;font-weight:900;letter-spacing:-.035em;line-height:1;padding:.12em .28em .16em;border-radius:.18em;box-shadow:0 18px 40px -18px #000c;transform-origin:left center}
  #ad .nv{background:#07122a;color:#fff}
  #ad .or{background:#ff5a1f;color:#230e00}
  #ad .wh{background:#fff;color:#07122a}
  #ad .ic{background:#b8e6ff;color:#04223a}
  #ad .o{color:#ff5a1f}
  #ad .mono{font-family:"IBM Plex Mono",monospace;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
  #ad .end{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 38%,#13244a 0%,#07122a 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;text-align:center;padding:0 80px 200px}
  #ad .wm{font-stretch:125%;font-weight:900;letter-spacing:-.05em;line-height:.86}
  #ad .wm b{color:#ff5a1f}
  #ad .flake{position:absolute;border-radius:50%;background:#fff}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const ad = document.createElement('div'); ad.id = 'ad';
  ad.innerHTML = `
  <div class="cap" id="c1" style="top:230px"><span class="ln mono nv" style="font-size:30px">POV: Regina, overnight</span><span class="ln wh" id="cm" style="font-size:190px">0 cm</span><span class="ln nv" style="font-size:64px">of fresh snow.</span></div>
  <div class="cap" id="c2" style="top:230px"><span class="ln mono ic" style="font-size:30px">7:40 AM</span><span class="ln nv" style="font-size:80px">Then the plow</span><span class="ln or" style="font-size:92px">buries you.</span><span class="ln wh" style="font-size:44px">Every. Single. Time.</span></div>
  <div class="cap" id="c3" style="top:200px"><span class="ln nv wm" style="font-size:108px">S<b>NO</b>W <b>WAY</b></span><span class="ln wh" style="font-size:64px">you're shovelling</span><span class="ln wh" style="font-size:64px">this yourself.</span></div>
  <div class="cap" id="c4" style="top:230px"><span class="ln or" style="font-size:92px">$30</span><span class="ln nv" style="font-size:46px">Driveway + walk + sidewalk</span><span class="ln wh" style="font-size:46px">Same day or next morning</span><span class="ln ic" style="font-size:46px">Pay after. No contracts.</span></div>
  <div class="end" id="end">
    <img id="endlogo" src="__SHOVEL__" width="560" height="560">
    <div class="wm" id="endwm" style="font-size:124px">S<b>NO</b>W <b>WAY</b></div>
    <div id="endsub" style="font-stretch:115%;font-weight:850;font-size:54px;letter-spacing:-.02em;color:#b8e6ff">you're shovelling this yourself.</div>
    <div id="endcta" style="background:#ff5a1f;color:#230e00;border-radius:34px;padding:26px 46px;display:flex;flex-direction:column;gap:6px;align-items:center">
      <span class="mono" style="font-size:26px">Driveways $30 · Text to book</span>
      <span style="font-stretch:112%;font-weight:900;font-size:82px;letter-spacing:-.01em">306-XXX-XXXX</span>
    </div>
    <div class="mono" id="endloc" style="font-size:28px;color:#9fb3cb">Regina, SK · Deji &amp; Jide</div>
  </div>`;
  document.body.appendChild(ad);
  // falling flakes on the end card
  const end = ad.querySelector('#end'); const flakes = [];
  for (let i = 0; i < 70; i++) { const f = document.createElement('i'); f.className = 'flake'; const s = 3 + Math.random() * 7; f.style.width = f.style.height = s + 'px'; f.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2); end.appendChild(f); flakes.push({ f, x: Math.random() * 1080, y: Math.random() * 1920, v: 60 + Math.random() * 140, d: Math.random() * 6 }); }

  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = k => 1 - Math.pow(1 - k, 3);
  const back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  // a caption block: lines pop in one after another, then the block leaves
  function block(id, t, t0, t1, stagger = 0.18) {
    const el = document.getElementById(id); const lines = [...el.children];
    const out = clamp((t - (t1 - 0.25)) / 0.25);
    el.style.opacity = t < t0 - 0.01 || t > t1 ? 0 : 1 - out;
    lines.forEach((ln, i) => { const k = clamp((t - t0 - i * stagger) / 0.32); const s = back(Math.min(1, k)); ln.style.opacity = k > 0 ? Math.min(1, k * 2.5) : 0; ln.style.transform = `translateX(${(1 - ease(k)) * -60}px) scale(${0.6 + 0.4 * s}) rotate(${(i % 2 ? 1.2 : -1.2) * (1 - out)}deg)`; });
  }
  window.__ad = t => {
    block('c1', t, 0.25, 3.05); block('c2', t, 3.3, 6.05); block('c3', t, 6.35, 10.45, 0.25); block('c4', t, 10.6, 13.05, 0.32);
    const cm = Math.round(14 * ease(clamp((t - 0.4) / 2.2))); document.getElementById('cm').textContent = cm + ' cm';
    // end card
    const e = clamp((t - 13.0) / 0.45); end.style.opacity = e; end.style.display = e > 0 ? 'flex' : 'none';
    const pop = (sel, t0) => { const k = clamp((t - t0) / 0.45); const n = document.querySelector(sel); n.style.opacity = Math.min(1, k * 2); n.style.transform = `scale(${0.4 + 0.6 * back(k)})`; };
    pop('#endlogo', 13.25); pop('#endwm', 13.6); pop('#endsub', 13.85); pop('#endcta', 14.1); pop('#endloc', 14.35);
    const lg = document.querySelector('#endlogo'); if (t > 13.7) lg.style.transform = `scale(1) rotate(${Math.sin((t - 13.7) * 2.2) * 3}deg)`;
    flakes.forEach(o => { const y = (o.y + o.v * t) % 1960 - 20; const x = o.x + Math.sin(t * 1.2 + o.d) * 18; o.f.style.transform = `translate(${x}px,${y}px)`; });
  };
})();
