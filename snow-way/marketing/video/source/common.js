// Shared helpers for the Snow Way films. Injected into a copy of the site; the site's frame loop calls window.__film(API,dt,now).
(() => {
const F = window.F = {};
F.clamp = v => Math.max(0, Math.min(1, v));
F.ss = (a, b, v) => { const k = F.clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
F.lin = (a, b, v) => F.clamp((v - a) / (b - a));
F.lerp = (a, b, t) => a + (b - a) * t;
F.io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
F.out = k => 1 - Math.pow(1 - k, 3);
F.back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
F.L3 = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t), F.lerp(a[2], b[2], t)];
F.path = (pts, u) => { // piecewise-linear path by length, u 0..1
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let s = F.clamp(u) * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, s / seg[i]) : 1; const a = pts[i], b = pts[i + 1]; return { x: F.lerp(a[0], b[0], k), z: F.lerp(a[1], b[1], k), face: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } s -= seg[i]; }
  const e = pts[pts.length - 1]; return { x: e[0], z: e[1], face: 0 };
};
F.t = () => window.__filmT || 0;

// ---------- overlay root ----------
F.overlay = (css, html) => {
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,600;1,700&display=swap">');
  const base = `
  .top,.banner,.hud,.rail,.marquee,section,.cta-band,footer,.toast,.tags{display:none!important}
  .beats{visibility:hidden!important}
  .pin::before,.pin::after{opacity:0!important}
  #fx{position:fixed;inset:0;z-index:999;pointer-events:none;font-family:Archivo,sans-serif;color:#fff;overflow:hidden}
  #fx .vig{position:absolute;inset:0;background:radial-gradient(125% 85% at 50% 45%,rgba(0,0,0,0) 55%,rgba(4,10,24,.42) 100%)}
  #fx .cap{position:absolute;left:70px;right:150px;top:1215px;text-align:center;font-stretch:112%;font-weight:900;font-size:70px;line-height:1.08;letter-spacing:-.01em;
     color:#fff;-webkit-text-stroke:12px #07122a;paint-order:stroke fill;text-shadow:0 7px 0 rgba(7,18,42,.55);transform-origin:50% 60%}
  #fx .cap span{display:inline-block;margin:0 .12em;transition:none}
  #fx .cap span.on{color:#ff5a1f;transform:scale(1.08) translateY(-2px)}
  #fx .cap span.pre{opacity:.0}
  #fx .mono{font-family:"IBM Plex Mono",monospace;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
  #fx .card{position:absolute;left:58px;top:280px;width:600px;background:rgba(250,248,242,.96);color:#07122a;border-radius:6px;padding:26px 30px 24px 38px;box-shadow:0 26px 60px -24px rgba(0,0,0,.65);transform-origin:0 50%}
  #fx .card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:12px;background:#ff5a1f;border-radius:6px 0 0 6px}
  #fx .card .k{font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:22px;letter-spacing:.18em;color:#c2410c}
  #fx .card .n{font-family:Archivo;font-stretch:118%;font-weight:900;font-size:50px;letter-spacing:-.02em;line-height:1;margin-top:10px}
  #fx .card .l{font-family:"Playfair Display",serif;font-style:italic;font-weight:600;font-size:40px;color:#3d4b63;margin-top:8px}
  #fx .card .s{font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:24px;letter-spacing:.06em;margin-top:16px;padding-top:14px;border-top:2px dashed rgba(7,18,42,.22)}
  #fx .card .s b{color:#c2410c}
  #fx svg.ptr{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  #fx .tl{position:absolute;right:60px;top:150px;display:flex;align-items:center;gap:14px;font-size:30px;background:rgba(7,18,42,.72);padding:12px 20px;border-radius:10px}
  #fx .tl i{width:20px;height:20px;border-radius:50%;background:#ff3b30;display:inline-block}
  #fx .end{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 38%,#13244a 0%,#07122a 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;text-align:center;padding:0 80px 240px}
  #fx .wm{font-stretch:125%;font-weight:900;letter-spacing:-.05em;line-height:.86}
  #fx .wm b{color:#ff5a1f}
  #fx .flake{position:absolute;border-radius:50%;background:#fff}
  `;
  const st = document.createElement('style'); st.textContent = base + css; document.head.appendChild(st);
  const fx = document.createElement('div'); fx.id = 'fx'; fx.innerHTML = '<div class="vig"></div>' + html; document.body.appendChild(fx);
  return fx;
};
F.$ = s => document.querySelector(s);
F.show = (el, o, tf) => { if (typeof el === 'string') el = F.$(el); el.style.opacity = o; el.style.display = o > 0.001 ? '' : 'none'; if (tf != null) el.style.transform = tf; };
// pop-in / pop-out between t0 and t1
F.pop = (el, t, t0, t1, from = 'scale', dur = 0.38) => {
  if (typeof el === 'string') el = F.$(el);
  const k = F.clamp((t - t0) / dur), o = 1 - F.clamp((t - (t1 - 0.25)) / 0.25);
  const vis = t >= t0 && t <= t1; const s = F.back(k);
  let tf = '';
  if (from === 'scale') tf = `scale(${0.5 + 0.5 * s})`;
  else if (from === 'left') tf = `translateX(${(1 - F.out(k)) * -140}px) scale(${0.85 + 0.15 * s})`;
  else if (from === 'up') tf = `translateY(${(1 - F.out(k)) * 60}px)`;
  F.show(el, vis ? Math.min(1, k * 2.2) * o : 0, tf);
  return k;
};

// ---------- karaoke captions ----------
F.captions = (el, lines) => {
  const chunks = [];
  lines.forEach(L => { let i = 0; L.chunks.forEach(n => { const ws = L.words.slice(i, i + n).map(([w, s, e]) => ({ w, s: L.at + s, e: L.at + e })); i += n; chunks.push({ ws }); }); });
  chunks.forEach((c, i) => { c.t0 = c.ws[0].s - 0.08; const nx = chunks[i + 1]; const lastE = c.ws[c.ws.length - 1].e; c.t1 = nx && nx.ws[0].s - 0.08 < lastE + 0.9 ? nx.ws[0].s - 0.08 : lastE + 0.6; });
  let cur = -1;
  return t => {
    const idx = chunks.findIndex(c => t >= c.t0 && t < c.t1);
    if (idx !== cur) { cur = idx; el.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span>${w.w}</span>`).join(' '); }
    if (idx < 0) return;
    const c = chunks[idx], spans = el.children;
    let on = -1; c.ws.forEach((w, j) => { if (t >= w.s - 0.04) on = j; });
    c.ws.forEach((w, j) => { spans[j].className = j === on ? 'on' : ''; });
    const k = F.clamp((t - c.t0) / 0.16); el.style.transform = `scale(${0.88 + 0.12 * F.back(k)})`; el.style.opacity = Math.min(1, k * 3);
  };
};

// ---------- camera ----------
F.camera = (A, shots, t) => {
  const s = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
  const k = F.clamp((t - s.t0) / (s.t1 - s.t0)), e = (s.ease || (x => x * 0.4 + F.io(x) * 0.6))(k);
  const p = F.L3(s.p0, s.p1 || s.p0, e), q = F.L3(s.q0, s.q1 || s.q0, e);
  const hh = s.hh ?? 0.02; p[0] += Math.sin(t * 1.3) * hh; p[1] += Math.sin(t * 1.7 + 1) * hh * 0.6; q[0] += Math.sin(t * 0.9 + 2) * hh * 0.5; q[1] += Math.sin(t * 1.1) * hh * 0.4;
  if (s.shake) { const a = s.shake(t); p[0] += Math.sin(t * 61) * a; p[1] += Math.sin(t * 47 + 1) * a; }
  A.wantPos.set(p[0], p[1], p[2]); A.wantTgt.set(q[0], q[1], q[2]); A.camPos.copy(A.wantPos); A.camTgt.copy(A.wantTgt);
  const fov = F.lerp(s.f0 || 46, s.f1 || s.f0 || 46, e); if (Math.abs(A.cam.fov - fov) > 1e-4) { A.cam.fov = fov; A.cam.updateProjectionMatrix(); }
  A.cam.position.copy(A.camPos); A.cam.lookAt(A.camTgt); A.cam.updateMatrixWorld();
  return s;
};
F.proj = (A, x, y, z) => { const v = new A.T.Vector3(x, y, z).project(A.cam); const r = A.R.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, ok: v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2 }; };
F.wpos = (A, obj) => { const v = new A.T.Vector3(); obj.getWorldPosition(v); return v; };

// ---------- textures ----------
F.plaid = (A, a, b) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.globalAlpha = 0.72; g.fillRect(0, 0, 64, 128); g.fillRect(0, 0, 128, 64); g.globalAlpha = 0.5; g.fillRect(0, 0, 64, 64);
  g.globalAlpha = 0.18; g.fillStyle = '#000'; for (let i = 0; i < 128; i += 4) { g.fillRect(i, 0, 1, 128); g.fillRect(0, i, 128, 1); }
  const t = new A.T.CanvasTexture(cv); t.wrapS = t.wrapT = A.T.RepeatWrapping; t.repeat.set(3, 3); t.encoding = A.T.sRGBEncoding; return t; };

// ---------- people ----------
F.human = (A, o) => {
  const T = A.T, M = A.M;
  const g = new T.Group(); A.scene.add(g);
  const tilt = new T.Group(); g.add(tilt);
  const mk = (geo, m, x, y, z, par) => { const me = new T.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; par.add(me); return me; };
  const skin = M(o.skin ?? 0xd8a07a, { r: 0.6 }), hairM = M(o.hair ?? 0x3a2416, { r: 0.9 });
  const top = o.top, sleeve = o.sleeve || top;
  const pants = M(o.pants ?? 0x2f3b55, { r: 0.85 }), boot = M(o.boot ?? 0x3b2a1c, { r: 0.75 });
  const P = {};
  const hip = new T.Group(); hip.position.y = 0.9; tilt.add(hip); P.hip = hip;
  ['L', 'R'].forEach((s, i) => { const leg = new T.Group(); leg.position.set(i ? 0.11 : -0.11, 0, 0); hip.add(leg);
    const lg = new T.CylinderGeometry(0.088, 0.08, 0.78, 10); lg.translate(0, -0.39, 0); mk(lg, pants, 0, 0, 0, leg);
    mk(new T.BoxGeometry(0.22, 0.22, 0.34), boot, 0, -0.8, 0.05, leg);
    mk(new T.CylinderGeometry(0.115, 0.115, 0.07, 12), o.cuff ? M(o.cuff, { r: 0.95 }) : boot, 0, -0.67, 0, leg);
    P['leg' + s] = leg; });
  const body = new T.Group(); body.position.y = 0.9; tilt.add(body); P.body = body;
  const tr = o.puffy ? 0.27 : 0.215;
  mk(new T.CylinderGeometry(tr * 0.93, tr, 0.7, 18), top, 0, 0.35, 0, body);
  if (o.robe) {
    const sk = new T.CylinderGeometry(0.235, 0.32, 0.6, 18, 1, true); sk.translate(0, -0.3, 0); mk(sk, top, 0, 0.03, 0, body);
    mk(new T.TorusGeometry(0.228, 0.032, 8, 22), o.belt, 0, 0.07, 0, body).rotation.x = Math.PI / 2;
    mk(new T.BoxGeometry(0.13, 0.26, 0.02), M(0xf1f1ee, { r: 0.9 }), 0, 0.52, 0.2, body);
    const la = mk(new T.BoxGeometry(0.055, 0.36, 0.022), o.belt, -0.075, 0.5, 0.206, body); la.rotation.z = -0.38;
    const lb = mk(new T.BoxGeometry(0.055, 0.36, 0.022), o.belt, 0.075, 0.5, 0.206, body); lb.rotation.z = 0.38;
  }
  if (o.puffy) { [0.12, 0.34, 0.56].forEach(y => mk(new T.TorusGeometry(tr * 0.97, 0.036, 8, 22), top, 0, y, 0, body).rotation.x = Math.PI / 2);
    mk(new T.TorusGeometry(0.15, 0.075, 8, 18), o.fur ? M(o.fur, { r: 1 }) : top, 0, 0.72, -0.02, body).rotation.x = Math.PI / 2; }
  mk(new T.CylinderGeometry(0.07, 0.08, 0.12, 10), skin, 0, 0.75, 0, body);
  const head = new T.Group(); head.position.y = 0.92; body.add(head); P.head = head;
  mk(new T.SphereGeometry(0.16, 22, 16), skin, 0, 0, 0, head);
  const eye = M(0x15100c, { r: 0.3 }), eg = new T.SphereGeometry(0.022, 10, 8);
  P.eyeL = mk(eg, eye, -0.056, 0.028, 0.146, head); P.eyeR = mk(eg, eye, 0.056, 0.028, 0.146, head);
  const bg = new T.BoxGeometry(0.068, 0.018, 0.02);
  P.browL = mk(bg, hairM, -0.058, 0.078, 0.146, head); P.browR = mk(bg, hairM, 0.058, 0.078, 0.146, head);
  mk(new T.SphereGeometry(0.034, 10, 8), skin, 0, -0.012, 0.162, head);
  if (o.stache) mk(new T.BoxGeometry(0.115, 0.03, 0.036), hairM, 0, -0.056, 0.15, head);
  P.mouth = mk(new T.BoxGeometry(0.05, 0.014, 0.012), M(0x5a2420, { r: 0.6 }), 0, -0.09, 0.145, head);
  [-1, 1].forEach(sx => mk(new T.SphereGeometry(0.036, 8, 6), skin, sx * 0.158, 0, 0, head));
  if (o.bedhead) { mk(new T.SphereGeometry(0.168, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.43), hairM, 0, 0.012, -0.012, head);
    [[0.02, 0.16, 0.03, -0.9, 0.5], [-0.06, 0.15, -0.04, 1.1, -0.3], [0.08, 0.13, -0.07, -1.3, -0.6], [-0.02, 0.14, -0.11, 0.4, -1.2], [0.1, 0.1, 0.05, -1.6, 0.3]].forEach(([x, y, z, r, rx]) => { const c = mk(new T.ConeGeometry(0.03, 0.08, 5), hairM, x, y, z, head); c.rotation.z = r; c.rotation.x = rx; }); }
  if (o.toque) { const tq = mk(new T.SphereGeometry(0.174, 18, 10, 0, Math.PI * 2, 0, Math.PI / 1.9), o.toque, 0, 0.03, 0, head); tq.scale.y = 1.12;
    mk(new T.TorusGeometry(0.168, 0.036, 8, 20), o.band || o.toque, 0, 0.02, 0, head).rotation.x = Math.PI / 2;
    if (o.pom) mk(new T.SphereGeometry(0.062, 10, 8), o.pom, 0, 0.22, 0, head); }
  ['L', 'R'].forEach((s, i) => { const arm = new T.Group(); arm.position.set(i ? 0.275 : -0.275, 0.62, 0); body.add(arm);
    const ag = new T.CylinderGeometry(o.puffy ? 0.088 : 0.076, 0.068, 0.58, 10); ag.translate(0, -0.29, 0); mk(ag, sleeve, 0, 0, 0, arm);
    P['hand' + s] = mk(new T.SphereGeometry(0.063, 10, 8), o.mitt || skin, 0, -0.61, 0, arm); P['arm' + s] = arm; });
  P.thumb = mk(new T.CylinderGeometry(0.024, 0.024, 0.1, 6), o.mitt || skin, 0, -0.6, 0.075, P.armL); P.thumb.rotation.x = -1.4;
  const mug = new T.Group(); mug.position.set(0, -0.67, 0.07); P.armR.add(mug); P.mug = mug;
  const mm = M(o.mugColor ?? 0xff5a1f, { r: 0.35 });
  mk(new T.CylinderGeometry(0.058, 0.052, 0.13, 16), mm, 0, 0, 0, mug);
  mk(new T.TorusGeometry(0.036, 0.012, 6, 12), mm, 0.064, 0, 0, mug);
  mk(new T.CircleGeometry(0.05, 14), M(0x3b2314, { r: 0.3 }), 0, 0.064, 0, mug).rotation.x = -Math.PI / 2;
  // a regular shovel, held in front
  const sh = new T.Group(); sh.position.set(0, 0.3, 0.36); body.add(sh); P.shovel = sh;
  const Lh = 1.25, ha = -0.42; const hg = new T.CylinderGeometry(0.024, 0.024, Lh, 8); hg.translate(0, -Lh / 2, 0);
  mk(hg, A.mat.wood, 0, 0, 0, sh).rotation.x = ha;
  const dg = mk(new T.TorusGeometry(0.055, 0.016, 6, 12), A.mat.black, 0, 0.05, -0.02, sh); dg.rotation.x = ha;
  const blade = new T.Group(); blade.position.set(0, -Lh * Math.cos(ha), -Lh * Math.sin(ha)); sh.add(blade); P.blade = blade;
  mk(new T.BoxGeometry(0.52, 0.44, 0.03), M(o.bladeColor ?? 0x20242b, { r: 0.45 }), 0, 0.09, 0.05, blade).rotation.x = -0.32;
  P.load = mk(A.lumpGeo(0.4, 0.3, 5, 0.1), A.mat.snow, 0, -0.08, 0.18, blade); P.load.scale.y = 0.2;
  return { g, tilt, P };
};
// set a pose from a plain state object
F.set = (H, s) => { const P = H.P;
  H.g.position.set(s.x, s.y ?? 0.06, s.z); H.g.rotation.y = s.face ?? 0;
  H.tilt.rotation.set(s.tx ?? 0, 0, s.tz ?? 0);
  P.legL.rotation.set(s.lL ?? 0, 0, s.lLz ?? 0); P.legR.rotation.set(s.lR ?? 0, 0, s.lRz ?? 0);
  P.body.rotation.set(s.lean ?? 0, s.twist ?? 0, s.side ?? 0); P.body.position.y = 0.9 + (s.bob ?? 0);
  P.armL.rotation.set(s.aL ?? 0, s.aLy ?? 0, s.aLz ?? -0.08); P.armR.rotation.set(s.aR ?? 0, s.aRy ?? 0, s.aRz ?? 0.08);
  P.head.rotation.set(s.hx ?? 0, s.hy ?? 0, s.hz ?? 0);
  P.mug.visible = !!s.mug; P.shovel.visible = !!s.shovel; P.shovel.rotation.set(s.shx ?? 0, s.shy ?? 0, s.shz ?? 0);
  P.load.visible = !!s.load; P.thumb.visible = !!s.thumb;
  const b = s.brow ?? 0; P.browL.rotation.z = b; P.browR.rotation.z = -b; P.browL.position.y = P.browR.position.y = 0.078 + (s.browUp ?? 0);
  P.mouth.scale.set(s.mw ?? 1, s.mo ?? 1, 1);
  const blink = s.blink ? 0.15 : 1; P.eyeL.scale.y = P.eyeR.scale.y = blink;
  H.g.visible = s.vis ?? true;
};
F.walk = (ph, amp = 0.5) => { const w = Math.sin(ph); return { lL: w * amp, lR: -w * amp, aL: -w * amp * 0.75, aR: w * amp * 0.75, bob: Math.abs(w) * 0.03 }; };

// ---------- house add-ons: bay window and an opening front door ----------
F.bayWindow = (A, par, tint = 0x5f7f9f) => {
  const T = A.T, M = A.M, mat = A.mat, B = (w, h, d, m, x, y, z) => A.box(w, h, d, m, x, y, z, par);
  const x0 = -6.25, x1 = -3.75, z0 = -2.2, z1 = -1.2, yb = 0.3, yg0 = 1.02, yg1 = 2.48, yt = 2.6, cx = (x0 + x1) / 2, zc = (z0 + z1) / 2;
  const sid = A.sidingOf(tint);
  B(x1 - x0, yg0 - yb, 0.1, sid, cx, (yb + yg0) / 2, z1 - 0.05);
  B(0.1, yg0 - yb, z1 - z0, sid, x0 + 0.05, (yb + yg0) / 2, zc); B(0.1, yg0 - yb, z1 - z0, sid, x1 - 0.05, (yb + yg0) / 2, zc);
  B(x1 - x0 + 0.2, 0.08, z1 - z0 + 0.12, mat.trim, cx, yg0, zc + 0.04);
  B(x1 - x0 + 0.34, 0.14, z1 - z0 + 0.3, mat.trim, cx, yt, zc + 0.12);
  B(x1 - x0 + 0.34, 0.06, z1 - z0 + 0.3, mat.roof, cx, yt + 0.09, zc + 0.12);
  const cap = new T.Mesh(A.lumpGeo(x1 - x0 + 0.3, z1 - z0 + 0.26, 11, 0.14), mat.snow); cap.position.set(cx, yt + 0.12, zc + 0.12); cap.scale.y = 0.2; A.add(cap, par);
  [[x0 + 0.05, z1 - 0.05], [x1 - 0.05, z1 - 0.05], [x0 + 0.05, z0 + 0.1], [x1 - 0.05, z0 + 0.1]].forEach(([x, z]) => B(0.1, yt - yg0, 0.1, mat.trim, x, (yg0 + yt) / 2, z));
  [cx - 0.88, cx + 0.88].forEach(x => B(0.06, yg1 - yg0, 0.06, mat.trim, x, (yg0 + yg1) / 2, z1 - 0.05));
  // interior: warm wall, seat, curtains, lamp
  const warm = M(0xf0cf9e, { r: 0.9, e: 0x6b3d14, ei: 0.55 });
  B(x1 - x0 - 0.1, yt - yb, 0.04, warm, cx, (yb + yt) / 2, z0 + 0.2);
  B(x1 - x0 - 0.22, 0.05, z1 - z0 - 0.3, warm, cx, yt - 0.08, zc + 0.05);
  const cur = M(0x8a2433, { r: 0.95 });
  B(0.32, yt - yg0 - 0.1, 0.1, cur, x0 + 0.3, (yg0 + yt) / 2 - 0.05, z0 + 0.3); B(0.32, yt - yg0 - 0.1, 0.1, cur, x1 - 0.3, (yg0 + yt) / 2 - 0.05, z0 + 0.3);
  B(0.05, 0.9, 0.05, mat.black, x1 - 0.55, yg0 + 0.45, z0 + 0.42);
  const shade = new T.Mesh(new T.CylinderGeometry(0.1, 0.17, 0.2, 14, 1, true), M(0xfff1d6, { r: 0.8, e: 0xffc070, ei: 1.1 })); shade.position.set(x1 - 0.55, yg0 + 0.98, z0 + 0.42); A.add(shade, par);
  A.glow(x1 - 0.55, yg0 + 0.95, z0 + 0.5, 1.4, 0xffc070, 0.55, par);
  const pot = new T.Mesh(new T.CylinderGeometry(0.1, 0.08, 0.18, 12), M(0xc2410c, { r: 0.7 })); pot.position.set(x0 + 0.55, yg0 + 0.12, z1 - 0.32); A.add(pot, par);
  for (let i = 0; i < 6; i++) { const lf = new T.Mesh(new T.ConeGeometry(0.05, 0.36, 5), M(0x2f6b3a, { r: 0.8 })); lf.position.set(x0 + 0.55 + Math.sin(i * 1.7) * 0.05, yg0 + 0.36, z1 - 0.32 + Math.cos(i * 1.7) * 0.05); lf.rotation.set(Math.cos(i * 2.1) * 0.4, 0, Math.sin(i * 2.1) * 0.4); A.add(lf, par); }
  const pl = new T.PointLight(A.C(0xffc98a), 1.5, 4.2, 2); pl.position.set(cx, yg1 - 0.1, zc + 0.1); par.add(pl);
  const fill = new T.PointLight(A.C(0xffe2c0), 1.1, 2.4, 2); fill.position.set(cx, 1.95, z1 - 0.22); par.add(fill);
  // glass (transparent) + reflection streaks
  const gm = new T.MeshStandardMaterial({ color: A.C(0xcfe6ff), roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false });
  const gf = new T.Mesh(new T.PlaneGeometry(x1 - x0 - 0.1, yg1 - yg0), gm); gf.position.set(cx, (yg0 + yg1) / 2, z1 - 0.03); par.add(gf);
  [[x0 + 0.03, 1], [x1 - 0.03, -1]].forEach(([x, s]) => { const p = new T.Mesh(new T.PlaneGeometry(z1 - z0 - 0.2, yg1 - yg0), gm); p.position.set(x, (yg0 + yg1) / 2, zc + 0.05); p.rotation.y = s * Math.PI / 2; par.add(p); });
  const sm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false });
  [[cx - 1.0, 0.16], [cx - 0.82, 0.06], [cx + 0.95, 0.1]].forEach(([x, w]) => { const s = new T.Mesh(new T.PlaneGeometry(w, yg1 - yg0 + 0.2), sm); s.position.set(x, (yg0 + yg1) / 2, z1 - 0.02); s.rotation.z = 0.5; s.scale.y = 0.75; par.add(s); });
  return { x: cx, z: zc, seatY: yb, inside: [cx, z0 + 0.52] };
};
F.door = (A, par) => {
  const T = A.T, l = A.L, z = l.hZ1;
  A.lot.traverse(o => { if (!o.isMesh) return; const p = o.position;
    if (o.material === A.mat.door) o.visible = false;
    if (Math.abs(p.x + 2.6) < 0.01 && Math.abs(p.y - 2.25) < 0.01 && Math.abs(p.z - (z + 0.09)) < 0.01) o.visible = false;
    if (Math.abs(p.x + 2.25) < 0.01 && Math.abs(p.y - 1.55) < 0.01) o.visible = false; });
  const hall = new T.Mesh(new T.PlaneGeometry(0.98, 2.08), A.M(0x6b4a2c, { r: 1, e: 0xffb873, ei: 0.75 })); hall.position.set(-2.6, 1.6, z + 0.015); par.add(hall);
  const piv = new T.Group(); piv.position.set(-3.1, 1.6, z + 0.045); par.add(piv);
  A.box(1.0, 2.1, 0.08, A.mat.door, 0.5, 0, 0, piv); A.box(0.6, 0.5, 0.03, A.mat.glass, 0.5, 0.65, 0.05, piv); A.box(0.06, 0.06, 0.06, A.mat.alu, 0.85, -0.05, 0.07, piv);
  const spill = new T.PointLight(A.C(0xffc07a), 0, 5, 2); spill.position.set(-2.6, 1.9, z + 0.8); par.add(spill);
  return a => { piv.rotation.y = -a; hall.visible = a > 0.02; spill.intensity = 1.6 * F.clamp(a / 1.2); };
};
// snow clumps thrown off a shovel: deterministic from time
F.clumps = (A, n = 24) => { const T = A.T, list = []; const geo = new T.SphereGeometry(0.075, 8, 6);
  for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, A.mat.snow); m.castShadow = true; m.visible = false; A.scene.add(m); list.push(m); }
  return (events, t) => { let k = 0; list.forEach(m => m.visible = false);
    events.forEach(ev => { const u = (t - ev.t) / (ev.d || 0.55); if (u < 0 || u > 1) return;
      for (let j = 0; j < (ev.n || 5) && k < list.length; j++, k++) { const m = list[k]; const jx = Math.sin(j * 12.9 + ev.t * 7) * 0.22, jz = Math.cos(j * 7.3 + ev.t * 3) * 0.22, jy = Math.sin(j * 3.1) * 0.1;
        m.position.set(F.lerp(ev.a[0], ev.b[0] + jx, u), F.lerp(ev.a[1], ev.b[1], u) + Math.sin(Math.PI * u) * (ev.h || 0.9) + jy * u, F.lerp(ev.a[2], ev.b[2] + jz, u)); const s = 0.6 + (j % 3) * 0.35; m.scale.set(s, s, s); m.visible = true; } }); };
};
// steam puffs
F.steam = (A, n = 6) => { const T = A.T, list = [];
  for (let i = 0; i < n; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: A.softTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); A.scene.add(sp); list.push(sp); }
  return (pos, t, on = 1) => list.forEach((sp, i) => { const a = (t * 0.55 + i / n) % 1; sp.position.set(pos.x + Math.sin(t * 2 + i) * 0.04 * a, pos.y + 0.08 + a * 0.5, pos.z + Math.cos(t * 1.7 + i) * 0.03); const s = 0.08 + a * 0.22; sp.scale.set(s, s, 1); sp.material.opacity = on * Math.sin(Math.PI * a) * 0.5; sp.visible = on > 0.01; });
};
// a burst of snow puffs at a point
F.burst = (A, n = 40) => { const T = A.T, list = [];
  for (let i = 0; i < n; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: A.softTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); A.scene.add(sp); list.push(sp); }
  return (c, t, t0, dur = 0.9, power = 2.2, dir = [0, 0, 0]) => { const u = (t - t0) / dur; list.forEach((sp, i) => { if (u < 0 || u > 1) { sp.visible = false; return; }
    const a = i * 2.399, el = 0.25 + (i % 7) / 7 * 1.1, v = power * (0.6 + (i % 5) / 5);
    const tt = u * dur; sp.position.set(c[0] + (Math.cos(a) * Math.cos(el) * v + dir[0]) * tt, c[1] + Math.sin(el) * v * tt - 4.5 * tt * tt + 0.1, c[2] + (Math.sin(a) * Math.cos(el) * v + dir[2]) * tt);
    const s = 0.18 + u * 0.45 + (i % 3) * 0.08; sp.scale.set(s, s, 1); sp.material.opacity = (1 - u) * 0.85; sp.visible = true; }); };
};
})();
