// Video 2: the "In this town, everyone does this… except me" trend, Regina edition. Text on screen + music, ~17.6 s.
(() => {
const { clamp, ss, lin, lerp, io, out, back } = F;
const DUR = 17.6, B = 0.55;   // 109 BPM, scenes change every 6 beats
window.__filmDur = DUR;
const T1 = 6 * B, T2 = 12 * B, T3 = 18 * B, T4 = 22 * B, T5 = 26 * B;   // 3.3, 6.6, 9.9, 12.1, 14.3

const fx = F.overlay(`
  #fx .tt{position:absolute;left:90px;right:170px;top:300px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
  #fx .tt span{display:inline-block;background:#fff;color:#111;font-family:Archivo,sans-serif;font-stretch:100%;font-weight:800;font-size:66px;line-height:1.12;padding:6px 22px 10px;border-radius:16px;letter-spacing:-.01em;box-shadow:0 10px 30px -12px rgba(0,0,0,.5)}
  #fx .tt.big span{font-size:110px;padding:8px 30px 14px;border-radius:22px}
  #fx .tt.or span{background:#ff5a1f;color:#230e00}
  #fx .sub{position:absolute;left:90px;right:170px;top:1180px;text-align:center}
  #fx .sub span{display:inline-block;background:#07122a;color:#fff;font-family:Archivo;font-stretch:115%;font-weight:900;font-size:58px;padding:10px 26px 14px;border-radius:16px}
  #fx .sub b{color:#ff5a1f}
`, `
  <div class="tt" id="x1"><span>In Regina, everyone</span><span>shovels at 6 AM</span></div>
  <div class="tt" id="x2"><span>Everyone fights</span><span>the plow ridge</span></div>
  <div class="tt" id="x3"><span>Everyone's back</span><span>is wrecked</span></div>
  <div class="tt big or" id="x4"><span>…except me</span></div>
  <div class="tt" id="x5"><span>I just text</span><span>Snow Way</span></div>
  <div class="sub" id="s5"><span>Driveways from <b>$30</b> · pay after</span></div>
  <div class="tl mono" id="tl"><i></i><span>TIME-LAPSE ×8</span></div>
  <div class="end" id="end">
    <img id="e1" src="__SHOVEL__" width="480" height="480">
    <div class="wm" id="e2" style="font-size:132px">S<b>NO</b>W <b>WAY</b></div>
    <div id="e3" style="font-stretch:115%;font-weight:900;font-size:64px;letter-spacing:-.02em">Driveways from <span style="color:#ff5a1f">$30</span></div>
    <div id="e5" style="background:#ff5a1f;color:#230e00;border-radius:34px;padding:24px 46px;display:flex;flex-direction:column;gap:6px;align-items:center">
      <span class="mono" style="font-size:26px">Text to book</span>
      <span style="font-stretch:112%;font-weight:900;font-size:84px;letter-spacing:-.01em">306-XXX-XXXX</span>
    </div>
    <div class="mono" id="e6" style="font-size:26px;color:#9fb3cb">Regina, SK · Same day or next morning</div>
  </div>
`);
const end = F.$('#end'); const eflakes = [];
for (let i = 0; i < 60; i++) { const f = document.createElement('i'); f.className = 'flake'; const s = 3 + (i * 37 % 7); f.style.width = f.style.height = s + 'px'; f.style.opacity = (0.35 + (i * 13 % 10) / 18).toFixed(2); end.appendChild(f); eflakes.push({ f, x: (i * 487) % 1080, y: (i * 911) % 1920, v: 60 + (i * 53 % 140), d: i % 6 }); }

const SH = [
  { t0: 0, t1: T1, p0: [17.0, 1.9, 11.4], p1: [17.3, 1.75, 10.4], q0: [17.9, 1.0, 2.8], q1: [17.9, 1.0, 2.8], f0: 42 },
  { t0: T1, t1: T2, p0: [-11.5, 1.55, 11.6], p1: [-11.8, 1.5, 10.9], q0: [-13.5, 0.95, 6.5], q1: [-13.5, 0.95, 6.5], f0: 42 },
  { t0: T2, t1: T3, p0: [16.0, 1.85, 7.2], p1: [16.3, 1.8, 6.5], q0: [17.9, 1.45, 2.5], q1: [17.9, 1.45, 2.5], f0: 40 },
  { t0: T3, t1: T4, p0: [-4.6, 1.82, 3.2], p1: [-4.7, 1.8, 2.6], q0: [-5.0, 1.78, -1.6], q1: [-5.0, 1.78, -1.6], f0: 38 },
  { t0: T4, t1: T5, p0: [11.5, 8.6, 15.5], p1: [10.8, 8.1, 14.8], q0: [1.0, 0, 1.4], q1: [1.0, 0, 1.3], f0: 54 },
  { t0: T5, t1: 99, p0: [-14, 12, 22], p1: [-16, 14, 25], q0: [1, 0, -1], q1: [1, 0, -1], f0: 48 },
];

function stroke(c) {
  const o = { aLz: 0.3, aRz: -0.3 };
  if (c < 0.35) { const k = c / 0.35; return { ...o, lean: 0.35, aL: -1.0, aR: -1.0, shx: 0.12, bob: Math.sin(k * Math.PI) * 0.02, brow: -0.3 }; }
  if (c < 0.55) { const k = (c - 0.35) / 0.2; return { ...o, lean: lerp(0.35, 0.12, k), aL: -1.0 - 0.3 * k, aR: -1.0 - 0.3 * k, shx: lerp(0.12, -0.45, k), load: true, brow: -0.3 }; }
  if (c < 0.75) { const k = (c - 0.55) / 0.2; return { ...o, lean: 0.12, twist: 0.95 * out(k), aL: -1.3, aR: -1.3, shx: lerp(-0.45, -0.85, k), shy: 0.2 * k, load: c < 0.68, brow: -0.3 }; }
  const k = (c - 0.75) / 0.25; return { ...o, lean: lerp(0.12, 0.35, k), twist: 0.95 * (1 - io(k)), aL: lerp(-1.3, -1.0, k), aR: lerp(-1.3, -1.0, k), shx: lerp(-0.85, 0.12, k) };
}
function chop(c) { // raise the shovel overhead and slam it into the ridge
  if (c < 0.55) { const k = io(c / 0.55); return { lean: lerp(0.45, -0.12, k), aL: lerp(-1.0, -2.75, k), aR: lerp(-1.0, -2.75, k), aLz: 0.3, aRz: -0.3, shx: lerp(0.2, -1.4, k), brow: -0.45, mo: 2, mw: 0.8 }; }
  const k = Math.pow((c - 0.55) / 0.45, 0.5); return { lean: lerp(-0.12, 0.5, Math.min(1, k * 1.6)), aL: lerp(-2.75, -0.95, Math.min(1, k * 1.6)), aR: lerp(-2.75, -0.95, Math.min(1, k * 1.6)), aLz: 0.3, aRz: -0.3, shx: lerp(-1.4, 0.3, Math.min(1, k * 1.6)), brow: -0.45, mo: 3, mw: 0.7 };
}

let S = null;
function init(A) {
  const T = A.T, M = A.M, par = new T.Group(); A.scene.add(par);
  const robe = new T.MeshStandardMaterial({ map: F.plaid(A, '#b3261e', '#141414'), roughness: 0.95, side: T.DoubleSide });
  const H = F.human(A, { robe: true, top: robe, belt: M(0x141414, { r: 0.9 }), pants: 0x3b4f7a, boot: 0x4a3322, cuff: 0xe8e2d4, stache: true, bedhead: true, hair: 0x4a2c18, skin: 0xd59d74 });
  const N1 = F.human(A, { puffy: true, top: M(0x3f6b4a, { r: 0.8 }), fur: 0xd8cbb0, pants: 0x34507a, boot: 0x2b2118, toque: M(0xf2c230, { r: 0.95 }), band: M(0x1f3a2a, { r: 0.95 }), pom: M(0xf2c230, { r: 1 }), mitt: M(0x8a2433, { r: 0.9 }), skin: 0xb7835c, hair: 0x2a1a10 });
  const N2 = F.human(A, { puffy: true, top: M(0x5b3f8c, { r: 0.8 }), fur: 0x9a8f80, pants: 0x55585e, boot: 0x1d1d1f, toque: M(0xd62f2f, { r: 0.95 }), pom: M(0xffffff, { r: 1 }), mitt: M(0x1f1f22, { r: 0.9 }), skin: 0xe2b190, stache: true, hair: 0x6b4a2a });
  F.bayWindow(A, par);
  A.lot.traverse(o => { if (o.isMesh && o.material === A.mat.black && o.geometry.parameters && Math.abs(o.geometry.parameters.depth - 1.6) < 0.01) o.visible = false; });
  const spr = A.lot.children.find(o => o.isGroup && Math.abs(o.position.x + 5.6) < 0.01 && Math.abs(o.position.z - 2.4) < 0.01); if (spr) spr.position.set(-7.0, 0, 4.8);
  // neighbours' driveways (asphalt under the snow) and their clearing
  A.box(3.0, 0.07, 6.2, A.mat.asphalt, 17.9, 0, 1.9, par);
  A.box(3.0, 0.07, 7.2, A.mat.asphalt, -13.5, 0, 1.4, par);
  const c1 = { x0: 16.4, x1: 19.4, z0: -1.2, z1: -1.2, s: 0.25 }, c2 = { x0: -15.0, x1: -12.0, z0: -2.2, z1: 6.2, s: 0.25 }; A.SC.push(c1, c2);
  const r2 = new T.Mesh(A.lumpGeo(3.8, 1.1, 41, 0.4), A.mat.snow); r2.position.set(-13.5, 0.02, 7.45); r2.castShadow = r2.receiveShadow = true; A.scene.add(r2);
  const pile1 = new T.Mesh(A.lumpGeo(1.4, 4.4, 17, 0.5), A.mat.snow); pile1.position.set(20.3, 0.02, 1.8); pile1.scale.y = 0.6; pile1.castShadow = pile1.receiveShadow = true; A.scene.add(pile1);
  const pile2 = new T.Mesh(A.lumpGeo(1.4, 6.0, 19, 0.5), A.mat.snow); pile2.position.set(-11.2, 0.02, 1.6); pile2.scale.y = 0.75; pile2.castShadow = pile2.receiveShadow = true; A.scene.add(pile2);
  const clumps = F.clumps(A, 30), steam = F.steam(A, 7), chips = F.burst(A, 30);
  return { H, N1, N2, c1, c2, r2, clumps, steam, chips, last: '' };
}

window.__film = (A, dt, now) => {
  if (!S) S = init(A);
  const t = F.t(), l = A.L;
  A.setH(0.336, true); window.__heavy = 0.18;
  // street after the plow went by: packed road, curb banks, our ridge
  A.plow.visible = false; A.spray.visible = false; A.roadSnow.visible = false; A.setRidge(1);
  A.strips.forEach(m => { m.scale.y = 0.16; m.visible = true; });
  // our lot: cleared by the crew in the time-lapse shot
  const u = (t - T4) / (T5 - T4), Z = A.Zt;
  const v = t < T4 ? 0 : t >= T5 ? 1 : null;
  Z.windrow = v ?? lin(0, 0.22, u); Z.driveway = v ?? lin(0.08, 0.8, u); Z.walk = v ?? lin(0.25, 0.55, u); Z.sidewalk = v ?? lin(0.55, 0.92, u); Z.car = v ?? lin(0.7, 0.9, u); Z.steps = Z.back = Z.side = 0;
  // neighbour 1 shovels his driveway from the house toward the street
  const p1 = 0.2 + 0.45 * lin(0, T3, t); S.c1.z1 = -1.2 + p1 * 6.2;
  const sig = S.c1.z1.toFixed(3); if (sig !== S.last) { S.last = sig; A.refresh(); }
  const n1z = S.c1.z1 - 1.0;
  if (t < T2) { const per = 1.1, c = ((t + 0.3) % per) / per; F.set(S.N1, { x: 17.9, z: n1z, face: 0, shovel: true, ...stroke(c) }); }
  else { // back is wrecked: hands on the lower back, leaning back, wincing
    const k = ss(T2, T2 + 0.4, t), wob = Math.sin(t * 5.5);
    F.set(S.N1, { x: 17.9, z: n1z, face: -0.45, lean: lerp(0.2, -0.5, k) + wob * 0.05, side: wob * 0.08, aL: 0.85, aR: 0.85, aLz: 0.8, aRz: -0.8, hx: -0.35 * k, hy: wob * 0.15, brow: 0.5, browUp: 0.015, mo: 3.5, mw: 0.7, blink: Math.sin(t * 3) > 0.7 });
  }
  // neighbour 2 hacks at the plow ridge
  { const per = 0.55, c = ((t + 0.1) % per) / per; F.set(S.N2, { x: -13.5, z: 6.35, face: 0, shovel: true, ...chop(c) }); }
  S.r2.scale.y = 0.85 - 0.25 * lin(0, T3, t);
  // homeowner in the bay window
  { const st = { x: -5.0, y: 0.3, z: -1.66, face: 0, mug: true, aR: -1.15, aRz: -0.42, aL: -0.1, mw: 1.5, brow: 0.12, browUp: 0.008 };
    const k = ss(T3 + 0.25, T3 + 0.5, t) * (1 - ss(T3 + 1.1, T3 + 1.35, t)); st.aR = lerp(-1.15, -2.0, k); st.aRz = lerp(-0.42, -0.55, k); st.hx = -0.22 * k; st.blink = k > 0.5;
    if (t > T3 + 1.45) { const k2 = ss(T3 + 1.45, T3 + 1.7, t); st.aR = lerp(-1.15, -1.75, k2); st.aRz = lerp(-0.42, -0.12, k2); st.aL = lerp(-0.1, -1.45, k2); st.aLz = lerp(-0.08, 0.25, k2); st.thumb = k2 > 0.5; st.mw = 1.7; st.brow = 0.15; }
    F.set(S.H, st); }
  S.steam(F.wpos(A, S.H.P.mug), t, 1);
  // crew: hidden until the time-lapse, then clear everything
  const [Ac, Bc] = A.crew, P = (c, x, z, face, act) => { A.pose(c, [x, z], null, act, dt, now); c.g.rotation.y = face; };
  if (t < T4) { P(Ac, 4, 14, 0, 'hide'); P(Bc, 6, 14, 0, 'hide'); }
  else if (t < T5) {
    if (u < 0.22) P(Bc, l.dL - 0.6 + (l.dw + 1.2) * lin(0, 0.22, u), l.swZ1 + 1.35, Math.PI / 2, 'push');
    else if (u < 0.55) P(Bc, l.wMid, l.wZ0 + 0.45 + (l.swZ0 - l.wZ0 - 0.3) * lin(0.25, 0.55, u), 0, 'push');
    else if (u < 0.92) { const a = l.lotL + 0.5; P(Bc, a + (l.lotR - a - 0.8) * lin(0.55, 0.92, u), 5.85, Math.PI / 2, 'push'); }
    else P(Bc, 6.0, 4.2, -0.3, 'cheer');
    if (u < 0.08) P(Ac, 3.6, -1.7, 0, 'walk');
    else if (u < 0.44) P(Ac, 3.6, lerp(-1.7, 4.9, lin(0.08, 0.44, u)), 0, 'push');
    else if (u < 0.8) P(Ac, 6.2, lerp(-1.7, 4.9, lin(0.44, 0.8, u)), 0, 'push');
    else if (u < 0.92) P(Ac, 3.5, 0.9 + Math.sin(t * 20) * 0.6, Math.PI / 2, 'push');
    else P(Ac, 3.9, 4.4, 0.4, 'cheer');
  } else { P(Ac, 3.9, 4.4, 0.4, 'cheer'); P(Bc, 6.0, 4.2, -0.3, 'cheer'); }
  // effects: neighbour 1's tossed snow, neighbour 2's ridge chunks
  const ev = []; for (let c0 = -0.3; c0 < T2; c0 += 1.1) { const tt = c0 + 0.68 * 1.1; if (tt > 0) ev.push({ t: tt, d: 0.55, n: 5, h: 0.8, a: [18.6, 1.2, n1z + 0.55], b: [20.3, 1.0, n1z + 0.6] }); }
  S.clumps(ev, t);
  let hit = -1; for (let c0 = -0.1; c0 < T2 + 1; c0 += 0.55) { const th = c0 + 0.55 * 0.62; if (t >= th && t < th + 0.5) hit = th; }
  S.chips([-13.5, 0.7, 7.3], t, hit, 0.5, 1.6);
  F.camera(A, SH, t);
  // ---------- text ----------
  const tx = (id, a, b) => { const el = F.$(id); const k = clamp((t - a) / 0.22); F.show(el, t >= a && t < b ? Math.min(1, k * 3) : 0, `scale(${0.7 + 0.3 * back(k)})`); };
  tx('#x1', 0.12, T1); tx('#x2', T1 + 0.05, T2); tx('#x3', T2 + 0.05, T3); tx('#x4', T3 + 0.02, T4); tx('#x5', T4 + 0.05, T5); tx('#s5', T4 + 0.6, T5);
  F.show('#tl', t > T4 + 0.05 && t < T5 - 0.05 ? 1 : 0); F.$('#tl i').style.opacity = Math.sin(t * 9) > 0 ? 1 : 0.2;
  const e = lin(T5 - 0.15, T5 + 0.15, t); F.show(end, e); end.style.display = e > 0 ? 'flex' : 'none';
  [['#e1', T5 + 0.05], ['#e2', T5 + 0.3], ['#e3', T5 + 0.6], ['#e5', T5 + 1.1], ['#e6', T5 + 1.5]].forEach(([s, a]) => { const k = clamp((t - a) / 0.42); const n = F.$(s); n.style.opacity = Math.min(1, k * 2); n.style.transform = `scale(${0.4 + 0.6 * back(k)})`; });
  if (t > T5 + 0.5) F.$('#e1').style.transform = `scale(1) rotate(${Math.sin((t - T5 - 0.5) * 2.2) * 3}deg)`;
  eflakes.forEach(o => { const y = (o.y + o.v * t) % 1960 - 20; const x = o.x + Math.sin(t * 1.2 + o.d) * 18; o.f.style.transform = `translate(${x}px,${y}px)`; });
};
})();
