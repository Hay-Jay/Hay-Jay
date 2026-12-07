// Video 1, "Wild Regina": a nature documentary about the prairie homeowner. Timeline in seconds.
(() => {
const { clamp, ss, lin, lerp, io, out, back } = F;
const DUR = 49.0;
window.__filmDur = DUR;

// ---------- 2D overlay ----------
const fx = F.overlay(`
  #fx .title{position:absolute;left:0;right:0;top:640px;text-align:center}
  #fx .title::before{content:"";position:absolute;left:-200px;right:-200px;top:-260px;bottom:-240px;background:radial-gradient(50% 50% at 50% 50%,rgba(5,12,30,.62),rgba(5,12,30,0));z-index:-1}
  #fx .title .w1{font-family:"Playfair Display",serif;font-weight:900;font-size:190px;letter-spacing:.06em;line-height:.9;text-shadow:0 10px 40px rgba(0,0,0,.45)}
  #fx .title .w2{font-family:"Playfair Display",serif;font-weight:900;font-size:150px;letter-spacing:.14em;line-height:.95;text-shadow:0 10px 40px rgba(0,0,0,.45)}
  #fx .title .rule{width:420px;height:4px;background:#ff5a1f;margin:28px auto 22px}
  #fx .title .sub{font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:30px;letter-spacing:.32em;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.6)}
  #fx .ro{position:absolute;left:60px;top:150px;display:flex;flex-direction:column;gap:12px}
  #fx .ro div{font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:30px;letter-spacing:.16em;background:rgba(7,18,42,.66);padding:10px 18px;border-radius:8px;display:flex;align-items:center;gap:14px;width:max-content}
  #fx .ro div::before{content:"";width:14px;height:14px;background:#ff5a1f;border-radius:3px}
  #fx .ro .big{font-family:Archivo;font-stretch:120%;font-weight:900;font-size:84px;letter-spacing:-.02em;padding:6px 22px}
  #fx .ro .big::before{display:none}
  #fx .chips{position:absolute;left:58px;top:290px;display:flex;flex-direction:column;gap:16px;align-items:flex-start}
  #fx .chip{display:flex;align-items:center;gap:18px;background:#fff;color:#07122a;border-radius:16px;padding:14px 24px 14px 14px;box-shadow:0 20px 40px -18px rgba(0,0,0,.6);transform-origin:0 50%}
  #fx .chip b{font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:26px;letter-spacing:.14em;background:#ff5a1f;color:#230e00;padding:10px 14px;border-radius:10px}
  #fx .chip span{font-family:Archivo;font-stretch:112%;font-weight:850;font-size:44px;letter-spacing:-.015em}
  #fx .crack{position:absolute;left:0;top:0;width:330px;height:330px;margin:-165px 0 0 -165px}
`, `
  <div class="title" id="title"><div class="w1">WILD</div><div class="w2">REGINA</div><div class="rule"></div><div class="sub">A Snow Way nature documentary</div></div>
  <div class="ro" id="ro"><div id="ro1">Regina, SK</div><div id="ro2">−18 °C · 7:12 AM</div><div id="ro3">Overnight snowfall</div><div class="big" id="ro4">4 cm</div></div>
  <svg class="ptr" id="ptr"><line id="pl" stroke="#fff" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/><circle id="pc" r="16" fill="none" stroke="#ff5a1f" stroke-width="6"/><circle id="pd" r="6" fill="#fff"/></svg>
  <div class="card" id="k1"><div class="k">SPECIES 01 · OBSERVED</div><div class="n">THE PRAIRIE HOMEOWNER</div><div class="l">Homo shovelus reginae</div><div class="s">Status: <b>not a morning person</b></div></div>
  <div class="card" id="k2"><div class="k">PREDATOR · DANGER</div><div class="n">THE CITY PLOW</div><div class="l">Plowus maximus</div><div class="s">Diet: <b>freshly cleared driveways</b></div></div>
  <div class="card" id="k3"><div class="k">SPECIES 02 · RARE</div><div class="n">THE SNOW WAY CREW</div><div class="l">Pushus rapidus</div><div class="s">Status: <b>thriving</b> · Habitat: <b>your driveway</b></div></div>
  <div class="card" id="k4"><div class="k">SPECIES 01 · UPDATE</div><div class="n">THE PRAIRIE HOMEOWNER</div><div class="l">Homo shovelus reginae</div><div class="s">Status: <b>warm &amp; dry</b></div></div>
  <div class="chips" id="chips">
    <div class="chip" id="ch1"><b>FAST</b><span>Same day or next morning</span></div>
    <div class="chip" id="ch2"><b>EFFICIENT</b><span>Driveway, walk, sidewalk, ridge</span></div>
    <div class="chip" id="ch3"><b>AFFORDABLE</b><span>Driveways $30 · pay after</span></div>
  </div>
  <div class="tl mono" id="tl"><i></i><span id="tlx">TIME-LAPSE ×4</span></div>
  <svg class="crack" id="crack" viewBox="-100 -100 200 200"><polygon points="0,-92 16,-34 64,-70 34,-16 92,-8 36,12 70,62 14,32 0,90 -12,34 -66,66 -34,12 -94,4 -36,-14 -62,-66 -14,-34" fill="#ff5a1f" stroke="#07122a" stroke-width="7" stroke-linejoin="round"/><text x="0" y="13" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="40" font-style="italic" fill="#fff" stroke="#07122a" stroke-width="6" paint-order="stroke" style="font-stretch:120%">CRACK</text></svg>
  <div class="cap" id="cap"></div>
  <div class="end" id="end">
    <img id="e1" src="__SHOVEL__" width="500" height="500">
    <div class="wm" id="e2" style="font-size:132px">S<b>NO</b>W <b>WAY</b></div>
    <div id="e3" style="font-stretch:115%;font-weight:900;font-size:66px;letter-spacing:-.02em">Driveways from <span style="color:#ff5a1f">$30</span></div>
    <div id="e4" style="font-stretch:112%;font-weight:800;font-size:50px;letter-spacing:-.015em;color:#b8e6ff;line-height:1.1">Snow way you're shovelling<br>this yourself.</div>
    <div id="e5" style="background:#ff5a1f;color:#230e00;border-radius:34px;padding:24px 46px;display:flex;flex-direction:column;gap:6px;align-items:center">
      <span class="mono" style="font-size:26px">Text to book</span>
      <span style="font-stretch:112%;font-weight:900;font-size:84px;letter-spacing:-.01em">306-XXX-XXXX</span>
    </div>
    <div class="mono" id="e6" style="font-size:26px;color:#9fb3cb">Regina, SK · Same day or next morning · Pay after</div>
  </div>
`);
const end = F.$('#end'); const eflakes = [];
for (let i = 0; i < 70; i++) { const f = document.createElement('i'); f.className = 'flake'; const s = 3 + (i * 37 % 7); f.style.width = f.style.height = s + 'px'; f.style.opacity = (0.35 + (i * 13 % 10) / 18).toFixed(2); end.appendChild(f); eflakes.push({ f, x: (i * 487) % 1080, y: (i * 911) % 1920, v: 60 + (i * 53 % 140), d: i % 6 }); }

const W = (s) => s; // words: [text, start, end] relative to the line's start
const cap = F.captions(F.$('#cap'), [
  { at: 0.6, words: [['Regina,', 0, .8], ['Saskatchewan.', .88, 1.76], ['Minus', 2.64, 2.96], ['eighteen.', 3.12, 3.76], ['And', 4.32, 4.4], ['overnight…', 4.56, 5.68], ['fourteen', 5.8, 6.08], ['centimetres', 6.24, 6.88], ['of', 6.96, 7.12], ['fresh', 7.2, 7.44], ['snow.', 7.52, 8.24]], chunks: [2, 2, 2, 2, 3] },
  { at: 9.3, words: [['Here', .24, .4], ['we', .48, .56], ['observe', .8, 1.04], ['the', 1.12, 1.2], ['prairie', 1.28, 1.6], ['homeowner…', 1.68, 2.56], ['emerging', 2.68, 3.12], ['from', 3.2, 3.28], ['his', 3.4, 3.52], ['den…', 3.68, 4.16], ['to', 4.2, 4.24], ['inspect', 4.44, 4.64], ['the', 4.72, 4.8], ['damage.', 5.08, 5.6]], chunks: [3, 3, 4, 4] },
  { at: 15.2, words: [['Every', 0, .32], ['winter,', .4, 1.04], ['he', 1.12, 1.2], ['attempts', 1.28, 1.68], ['the', 1.8, 1.92], ['ancient', 2.08, 2.4], ['ritual', 2.48, 2.96], ['of', 3.04, 3.12], ['the', 3.16, 3.2], ['shovel.', 3.28, 3.79], ['It', 4.72, 4.88], ['rarely', 4.96, 5.36], ['ends', 5.44, 5.68], ['well.', 5.76, 6.4]], chunks: [2, 2, 3, 3, 4] },
  { at: 21.9, words: [['And', 0, .24], ['just', .32, .56], ['as', .64, .72], ['he', .8, .88], ['makes', 1.04, 1.2], ['progress…', 1.56, 2.0], ['nature', 2.8, 3.2], ['strikes', 3.36, 3.76], ['back.', 3.84, 4.56]], chunks: [4, 2, 3] },
  { at: 26.8, words: [['But', .08, .16], ['a', .2, .24], ['new', .32, .48], ['species', .64, 1.28], ['has', 1.36, 1.44], ['evolved.', 1.52, 2.2], ['Fast.', 3.08, 3.44], ['Efficient.', 3.68, 4.56], ['Remarkably', 4.8, 5.6], ['affordable.', 5.72, 6.72]], chunks: [4, 2, 1, 1, 2] },
  { at: 34.0, words: [['The', .24, .35], ['homeowner,', .45, 1.2], ['now', 1.28, 1.52], ['warm', 1.6, 1.84], ['and', 1.92, 2.0], ['dry,', 2.2, 2.72], ['observes', 2.84, 3.28], ['from', 3.36, 3.44], ['a', 3.52, 3.6], ['safe', 3.72, 3.84], ['distance.', 3.92, 4.8]], chunks: [2, 4, 2, 3] },
]);

// ---------- 3D ----------
const SH = [
  { t0: 0, t1: 4.6, p0: [-24, 23, 32], p1: [-16, 14, 23], q0: [1, 0, -2], q1: [2, 0.6, -1], f0: 50, hh: 0.05 },
  { t0: 4.6, t1: 9.1, p0: [3.6, 0.9, 12.0], p1: [4.0, 1.05, 9.6], q0: [3.4, 1.4, -2], q1: [3.2, 1.5, -2], f0: 46 },
  { t0: 9.1, t1: 13.7, p0: [-0.7, 1.4, 4.2], p1: [-1.4, 1.5, 2.3], q0: [-2.6, 1.5, -2], q1: [-2.6, 1.6, -1.8], f0: 44 },
  { t0: 13.7, t1: 15.0, p0: [-1.35, 2.38, -0.5], p1: [-1.55, 2.36, -0.7], q0: [-2.6, 2.12, -1.72], q1: [-2.6, 2.14, -1.72], f0: 40, f1: 36, hh: 0.01 },
  { t0: 15.0, t1: 18.4, p0: [6.6, 2.3, 10.4], p1: [6.3, 2.2, 9.6], q0: [5.2, 0.85, 3.8], q1: [5.2, 0.85, 3.8], f0: 40 },
  { t0: 18.4, t1: 21.7, p0: [8.0, 1.45, 6.9], p1: [7.6, 1.4, 6.4], q0: [4.9, 1.15, 3.6], q1: [4.9, 0.95, 3.6], f0: 38 },
  { t0: 21.7, t1: 24.4, p0: [8.6, 5.2, 13.2], p1: [8.0, 4.7, 12.4], q0: [5.0, 0.4, 4.3], q1: [5.0, 0.5, 4.6], f0: 44 },
  { t0: 26.1, t1: 26.8, p0: [7.9, 3.3, 8.6], p1: [7.7, 3.1, 8.3], q0: [5.0, 0.4, 4.6], q1: [5.0, 0.4, 4.6], f0: 40 },
  { t0: 24.4, t1: 26.1, p0: [1.0, 1.05, 13.6], p1: [1.5, 1.5, 13.0], q0: [5.2, 1.2, 5.4], q1: [5.0, 0.9, 5.1], f0: 46, shake: t => t > 25.3 && t < 26.3 ? 0.03 : 0 },
  { t0: 26.8, t1: 29.8, p0: [3.3, 0.95, 4.6], p1: [3.35, 0.95, 5.0], q0: [4.9, 1.75, 11], q1: [4.9, 1.65, 10.5], f0: 54 },
  { t0: 29.8, t1: 33.8, p0: [11.5, 8.6, 15.5], p1: [10.6, 8.0, 14.6], q0: [1.0, 0, 1.4], q1: [1.0, 0, 1.2], f0: 54 },
  { t0: 33.8, t1: 36.4, p0: [-4.3, 1.8, 2.9], p1: [-4.55, 1.78, 2.1], q0: [-5.0, 1.75, -1.6], q1: [-5.0, 1.75, -1.6], f0: 38 },
  { t0: 36.4, t1: 37.8, p0: [5.4, 1.25, 11.8], p1: [5.2, 1.3, 11.2], q0: [5.0, 1.4, 3.6], q1: [5.0, 1.45, 3.6], f0: 44 },
  { t0: 37.8, t1: 39.4, p0: [-4.6, 1.82, 3.2], p1: [-4.7, 1.82, 2.7], q0: [-5.0, 1.78, -1.6], q1: [-5.0, 1.78, -1.6], f0: 38 },
  { t0: 39.4, t1: 60, p0: [-14, 12, 22], p1: [-16, 14, 25], q0: [1, 0, -1], q1: [1, 0, -1], f0: 48 },
];

let S = null;
function init(A) {
  const T = A.T, l = A.L, M = A.M;
  const par = new T.Group(); A.scene.add(par);
  const robe = new T.MeshStandardMaterial({ map: F.plaid(A, '#b3261e', '#141414'), roughness: 0.95, side: T.DoubleSide });
  const H = F.human(A, { robe: true, top: robe, belt: M(0x141414, { r: 0.9 }), pants: 0x3b4f7a, boot: 0x4a3322, cuff: 0xe8e2d4, stache: true, bedhead: true, hair: 0x4a2c18, skin: 0xd59d74 });
  const bay = F.bayWindow(A, par);
  const door = F.door(A, par);
  const spr = A.lot.children.find(o => o.isGroup && Math.abs(o.position.x + 5.6) < 0.01 && Math.abs(o.position.z - 2.4) < 0.01); if (spr) spr.position.set(-7.0, 0, 4.8);
  A.lot.traverse(o => { if (o.isMesh && o.material === A.mat.black && o.geometry.parameters && Math.abs(o.geometry.parameters.depth - 1.6) < 0.01) o.visible = false; });
  const clumps = F.clumps(A, 30), steam = F.steam(A, 7), hit = F.burst(A, 46), poof = F.burst(A, 40);
  const dropped = H.P.shovel.clone(); A.scene.add(dropped); dropped.visible = false;
  const pile = new T.Mesh(A.lumpGeo(1.3, 2.2, 21, 0.4), A.mat.snow); pile.position.set(7.35, 0.02, 4.15); pile.castShadow = pile.receiveShadow = true; A.scene.add(pile);
  const dump = new T.Mesh(A.lumpGeo(1.15, 1.6, 33, 0.45), A.mat.snow); dump.position.set(5.0, 0.05, 4.25); dump.castShadow = dump.receiveShadow = true; A.scene.add(dump);
  const clr = { x0: 3.2, x1: 6.6, z0: -100.2, z1: -100, s: 0.25 }; A.SC.push(clr);
  // tossing events (shovel strokes) for the homeowner
  const strokes = [];
  for (let c = 15.15; c < 18.9; c += 1.55) strokes.push({ c, per: 1.55 });
  for (let c = 21.75; c < 23.6; c += 0.5) strokes.push({ c, per: 0.5 });
  const tosses = strokes.map(s => { const tt = s.c + 0.68 * s.per, z = Math.max(3.35, 3.3 + progress(tt) * 1.7 - 1.0); return { t: tt, d: s.per > 1 ? 0.6 : 0.3, n: 5, h: s.per > 1 ? 0.9 : 0.5, a: [5.6, 1.2, z + 0.55], b: [7.35, 0.55 + 0.4 * progress(tt), 4.2] }; });
  return { H, bay, door, clumps, steam, hit, poof, dropped, pile, dump, clr, strokes, tosses, lastClr: '' };
}

// driveway progress: 0 = untouched, 1 = cleared from the car to the sidewalk
function progress(t) {
  if (t < 15.0) return 0;
  if (t < 19.6) return 0.62 + 0.1 * lin(15.15, 19.0, t);
  if (t < 21.75) return 0.72;
  if (t < 23.7) return 0.72 + 0.28 * lin(21.75, 23.7, t);
  return 1;
}
const plowX = t => 30 - (t - 24.0) * 14.5;
function yAt(z) { if (z < -2.2) return 0.54; if (z < -1.5) return 0.54; if (z < -0.6) return lerp(0.54, 0.06, (z + 1.5) / 0.9); return 0.06; }

function homeowner(A, t, s) {
  const H = s.H; let st = { x: 0, z: 0, vis: false };
  const pr = progress(t);
  if (t >= 11.9 && t < 15.0) { // emerges onto the porch
    const u = lin(12.2, 13.2, t), z = lerp(-2.45, -1.72, u), w = u > 0 && u < 1 ? F.walk(t * 7, 0.42) : {};
    const look = ss(13.3, 13.6, t);
    st = { x: -2.6, y: yAt(z), z, face: 0, ...w, mug: true, aR: -0.95 + (w.aR || 0) * 0.2, aRz: -0.35, hy: look * 0.85, hx: -0.05, brow: -0.1 + look * 0.35, browUp: look * 0.02, mo: 1 + look * 2.5, mw: 1 - look * 0.4, blink: t > 12.6 && t < 12.72 };
    if (t > 12.25 && t < 12.6) { st.aR = -1.9; st.hx = -0.22; st.blink = true; } // first sip on the way out
  } else if (t >= 15.0 && t < 21.75) { // the ancient ritual
    const z = Math.max(3.35, 3.3 + pr * 1.7 - 1.0);
    st = { x: 4.9, z, face: 0, shovel: true };
    const sk = s.strokes.find(k => t >= k.c && t < k.c + k.per);
    if (t < 19.6 && sk) { const c = (t - sk.c) / sk.per; Object.assign(st, stroke(c)); }
    else if (t < 19.6) Object.assign(st, { lean: 0.32, aL: -1.0, aR: -1.0, aLz: 0.3, aRz: -0.3, shx: 0.12 });
    if (t >= 19.0 && t < 19.65) { const k = lin(19.0, 19.5, t); Object.assign(st, { lean: lerp(0.35, 0.1, k), shx: lerp(0.1, -0.5, k), load: true, aL: -1.0 - 0.3 * k, aR: -1.0 - 0.3 * k, aLz: 0.3, aRz: -0.3, brow: -0.25, mw: 1.4 }); }
    if (t >= 19.65) { // the back goes
      const k = ss(19.75, 20.3, t), tr = t > 19.75 ? Math.sin(t * 46) * 0.025 : 0;
      Object.assign(st, { lean: lerp(0.1, 0.92, k), side: tr, aL: lerp(-1.3, 0.75, k), aLz: lerp(0.3, 0.75, k), aR: lerp(-1.3, -0.5, k), aRz: lerp(-0.3, -0.1, k), hx: lerp(0, -0.55, k), brow: 0.5, browUp: 0.015, mo: 4, mw: 0.7,
        shovel: t < 20.35, shx: lerp(-0.5, 1.1, ss(19.9, 20.35, t)), load: false, blink: t > 19.75 && t < 19.95 });
    }
  } else if (t >= 21.75 && t < 24.4) { // time-lapse progress, then the proud pose
    const z = Math.max(3.35, 3.3 + pr * 1.7 - 1.0);
    st = { x: 4.9, z, face: 0, shovel: true };
    const sk = s.strokes.find(k => t >= k.c && t < k.c + k.per);
    if (sk) Object.assign(st, stroke((t - sk.c) / sk.per));
    if (t >= 23.7) { const u = lin(24.0, 24.35, t), w = u > 0 && u < 1 ? F.walk(t * 9, 0.45) : {};
      st = { x: lerp(4.9, 5.0, u), z: lerp(4.0, 5.55, u), face: 0, ...w, shovel: false, lean: -0.08, aL: 0.25, aR: 0.25, aLz: -0.75, aRz: 0.75, mw: 1.5, brow: -0.15 }; }
  } else if (t >= 24.4 && t < 29.8) { // proud, then the plow
    st = { x: 5.0, z: 5.55, face: 0, lean: -0.08, aL: 0.25, aR: 0.25, aLz: -0.75, aRz: 0.75, mw: 1.5, brow: -0.15, blink: t > 24.8 && t < 24.92 };
    const look = ss(24.9, 25.2, t); st.hy = look * 0.9;
    if (t > 25.3) { const k = ss(25.3, 25.5, t); Object.assign(st, { aL: lerp(0.25, -2.7, k) + Math.sin(t * 30) * 0.15, aR: lerp(0.25, -2.7, k) - Math.sin(t * 30) * 0.15, aLz: lerp(-0.75, -0.3, k), aRz: lerp(0.75, 0.3, k), mo: 4.5, mw: 0.7, brow: 0.45 }); }
    if (t > 25.88) { const k = Math.pow(lin(25.88, 26.22, t), 1.8), bounce = t > 26.22 ? Math.sin(lin(26.22, 26.45, t) * Math.PI) * 0.08 : 0;
      Object.assign(st, { tx: -1.5 * k + bounce, y: lerp(0.06, 0.15, k), lL: -1.1 * k, lR: -0.9 * k, hy: lerp(0.9, 0, k), aL: -2.8 + Math.sin(t * 25) * 0.4, aR: -2.6 - Math.sin(t * 25) * 0.4 }); }
    if (t > 26.5) { const wig = Math.sin(t * 9) * 0.18; Object.assign(st, { tx: -1.5, y: 0.15, lL: -1.1 + wig, lR: -0.9 - wig, aL: -2.8, aR: -2.6 }); }
  } else if (t >= 29.8 && t < 33.8) { // time-lapse: gets up and limps inside
    const u = (t - 29.8) / 4.0;
    if (u < 0.12) st = { x: 5.0, z: 5.55, y: 0.15, face: 0, tx: -1.5, lL: -1.1, lR: -0.9, aL: -2.8, aR: -2.6 };
    else if (u < 0.2) { const k = ss(0.12, 0.2, u); st = { x: 5.0, z: 5.55, y: lerp(0.15, 0.06, k), face: 0, tx: -1.5 * (1 - k), lean: 0.6 * k, lL: -1.1 * (1 - k), lR: -0.9 * (1 - k), aL: lerp(-2.8, 0.75, k), aLz: 0.75 * k, brow: 0.5, mo: 3 }; }
    else if (u < 0.6) { const p = F.path([[5.0, 5.55], [3.0, 3.9], [-2.2, -0.25], [-2.6, -0.6], [-2.6, -1.75], [-2.6, -2.55]], lin(0.2, 0.6, u)); const w = F.walk(t * 22, 0.4);
      st = { x: p.x, z: p.z, y: yAt(p.z), face: p.face, ...w, lean: 0.6, aL: 0.75, aLz: 0.75, side: Math.sin(t * 22) * 0.06, brow: 0.5, mo: 3, vis: p.z > -2.5 }; }
    else st = { x: 0, z: 0, vis: false };
  } else if (t >= 33.8) { // warm and dry, in the bay window
    st = { x: bay(s).x, y: 0.3, z: -1.66, face: 0, mug: true, aR: -1.15, aRz: -0.42, aL: -0.1, mw: 1.5, brow: 0.12, browUp: 0.008 };
    if (t > 34.5 && t < 35.5) { const k = ss(34.5, 34.8, t) * (1 - ss(35.2, 35.5, t)); st.aR = lerp(-1.15, -2.0, k); st.aRz = lerp(-0.42, -0.55, k); st.hx = -0.22 * k; st.blink = k > 0.5; }
    if (t > 37.85) { const k = ss(37.85, 38.1, t); st.aR = lerp(-1.15, -1.75, k); st.aRz = lerp(-0.42, -0.12, k); }
    if (t > 38.25) { const k = ss(38.25, 38.5, t); st.aL = lerp(-0.1, -1.45, k); st.aLz = lerp(-0.08, 0.25, k); st.thumb = k > 0.5; st.mw = 1.7; st.brow = 0.15; }
    st.blink = st.blink || (t > 37.9 && t < 38.02);
  }
  F.set(H, st);
  return st;
}
const bay = s => s.bay;
// one shovel stroke, c in 0..1: push, lift, twist and toss, return
function stroke(c) {
  const o = { aLz: 0.3, aRz: -0.3 };
  if (c < 0.35) { const k = c / 0.35; return { ...o, lean: 0.35, aL: -1.0, aR: -1.0, shx: 0.12, bob: Math.sin(k * Math.PI) * 0.02, lL: 0.25 * Math.sin(k * Math.PI), lR: -0.15 * Math.sin(k * Math.PI), brow: -0.3 }; }
  if (c < 0.55) { const k = (c - 0.35) / 0.2; return { ...o, lean: lerp(0.35, 0.12, k), aL: -1.0 - 0.3 * k, aR: -1.0 - 0.3 * k, shx: lerp(0.12, -0.45, k), load: true, brow: -0.3 }; }
  if (c < 0.75) { const k = (c - 0.55) / 0.2; return { ...o, lean: 0.12, twist: 0.95 * out(k), aL: -1.3, aR: -1.3, shx: lerp(-0.45, -0.85, k), shy: 0.2 * k, load: c < 0.68, brow: -0.3 }; }
  const k = (c - 0.75) / 0.25; return { ...o, lean: lerp(0.12, 0.35, k), twist: 0.95 * (1 - io(k)), aL: lerp(-1.3, -1.0, k), aR: lerp(-1.3, -1.0, k), shx: lerp(-0.85, 0.12, k) };
}

function crew(A, t, dt, now) {
  const [Ac, Bc] = A.crew, l = A.L, P = (c, x, z, face, act) => { A.pose(c, [x, z], null, act, dt, now); c.g.rotation.y = face; };
  if (t < 26.8) { P(Ac, 4.3, 14, Math.PI, 'hide'); P(Bc, 5.8, 14, Math.PI, 'hide'); return; }
  if (t < 29.8) { const u = lin(26.8, 29.8, t); P(Ac, 4.3, lerp(14.5, 9.0, u), Math.PI, 'walk'); P(Bc, lerp(5.8, 5.7, u), lerp(14.9, 9.4, u), Math.PI, 'walk'); return; }
  if (t < 33.8) {
    const u = (t - 29.8) / 4.0;
    // B: ridge, then the front walk, then the sidewalk
    if (u < 0.18) { const k = lin(0, 0.18, u); P(Bc, l.dL - 0.6 + (l.dw + 1.2) * k, l.swZ1 + 1.35, Math.PI / 2, 'push'); }
    else if (u < 0.24) { const p = F.path([[l.dR + 0.6, l.swZ1 + 1.35], [l.wMid, l.swZ1 + 0.6], [l.wMid, l.wZ0 + 0.45]], lin(0.18, 0.24, u)); P(Bc, p.x, p.z, p.face, 'walk'); }
    else if (u < 0.5) { const k = lin(0.24, 0.5, u); P(Bc, l.wMid, l.wZ0 + 0.45 + (l.swZ0 - l.wZ0 - 0.3) * k, 0, 'push'); }
    else if (u < 0.55) { const p = F.path([[l.wMid, l.swZ0 - 0.1], [l.lotL + 0.5, 5.85]], lin(0.5, 0.55, u)); P(Bc, p.x, p.z, p.face, 'walk'); }
    else if (u < 0.88) { const a = l.lotL + 0.5, k = lin(0.55, 0.88, u); P(Bc, a + (l.lotR - a - 0.8) * k, 5.85, Math.PI / 2, 'push'); }
    else if (u < 0.94) { const p = F.path([[l.lotR - 0.8, 5.85], [6.0, 4.2]], lin(0.88, 0.94, u)); P(Bc, p.x, p.z, p.face, 'walk'); }
    else P(Bc, 6.0, 4.2, -0.5, 'cheer');
    // A: two lanes either side of the car, then brushes the car off
    if (u < 0.08) { const p = F.path([[4.3, 9.0], [3.5, 4.0], [3.6, -1.7]], lin(0, 0.08, u)); P(Ac, p.x, p.z, p.face, 'walk'); }
    else if (u < 0.4) { const k = lin(0.08, 0.4, u); P(Ac, 3.6, lerp(-1.7, 4.9, k), 0, 'push'); }
    else if (u < 0.44) { const p = F.path([[3.6, 4.9], [6.2, 4.9], [6.2, -1.7]], lin(0.4, 0.44, u)); P(Ac, p.x, p.z, p.face, 'walk'); }
    else if (u < 0.76) { const k = lin(0.44, 0.76, u); P(Ac, 6.2, lerp(-1.7, 4.9, k), 0, 'push'); }
    else if (u < 0.88) P(Ac, 3.5, 0.9 + Math.sin(t * 20) * 0.6, Math.PI / 2, 'push');
    else if (u < 0.94) { const p = F.path([[3.5, 0.9], [3.9, 4.4]], lin(0.88, 0.94, u)); P(Ac, p.x, p.z, p.face, 'walk'); }
    else P(Ac, 3.9, 4.4, 0.5, 'cheer');
    return;
  }
  P(Ac, 4.0, 4.4, 0.12, 'cheer'); P(Bc, 6.0, 4.2, -0.1, 'cheer');
}

function zones(A, t) {
  const Z = A.Zt; const u = (t - 29.8) / 4.0;
  const v = t < 29.8 ? 0 : t >= 33.8 ? 1 : null;
  Z.windrow = v ?? lin(0, 0.18, u); Z.walk = v ?? lin(0.24, 0.5, u); Z.sidewalk = v ?? lin(0.55, 0.88, u); Z.driveway = v ?? lin(0.08, 0.76, u); Z.car = v ?? lin(0.76, 0.88, u);
  Z.steps = 0; Z.back = 0; Z.side = 0;
}

function street(A, t) {
  const l = A.L, px = t < 24 ? 60 : t > 27.4 ? -99 : plowX(t);
  A.plow.visible = t >= 24 && t <= 27.4; A.plow.position.set(px, 0, l.lane); A.spray.visible = A.plow.visible;
  A.setRidge(t < 24 ? 0 : clamp((l.dR + 3 - px) / (l.dw + 6)));
  A.strips.forEach(m => { const f = t < 24 ? 0 : clamp((m.userData.cx + 3 - px) / 5); m.scale.y = Math.max(0.001, 0.16 * f); m.visible = f > 0.01; });
  const rs = A.roadSnow; rs.visible = px > -60; const rx = Math.min(60, px); rs.position.x = rx; rs.scale.set(Math.max(0.01, rx + 60), 0.04 + 0.336 * 0.55, 1);
  return px;
}

let lastT = -1;
window.__film = (A, dt, now) => {
  if (!S) S = init(A);
  const t = F.t(), l = A.L;
  // weather
  const hk = io(lin(5.0, 7.4, t)); const h = lerp(0.1, 0.336, hk); A.setH(h, true);
  window.__heavy = t < 9.1 ? 1 : t < 26.8 ? 0.3 : 0.16;
  const px = street(A, t); zones(A, t);
  // driveway clearing by the homeowner
  const pr = progress(t); if (pr > 0.01) { S.clr.z0 = 3.3; S.clr.z1 = 3.3 + pr * 1.7; } else { S.clr.z0 = -100.2; S.clr.z1 = -100; }
  const sig = S.clr.z1.toFixed(3); if (sig !== S.lastClr) { S.lastClr = sig; A.refresh(); }
  S.pile.scale.y = 0.06 + 0.5 * pr;
  S.dump.scale.y = t < 26.15 ? 0.001 : 0.42 * ss(26.15, 26.45, t) * (1 - ss(32.0, 32.6, t)); S.dump.visible = S.dump.scale.y > 0.01;
  // door
  const da = t < 11.9 ? 0 : t < 15.0 ? 1.45 * ss(11.9, 12.35, t) : (t > 31.7 && t < 32.9) ? 1.45 * ss(31.7, 31.95, t) * (1 - ss(32.5, 32.8, t)) : 0;
  S.door(da);
  const st = homeowner(A, t, S);
  // dropped shovel: lying in the snow after the back goes; planted beside him for the proud pose
  if (t >= 20.35 && t < 21.75) { S.dropped.visible = true; S.dropped.position.set(5.15, 0.36, 4.35); S.dropped.rotation.set(-1.45, 0.3, 0); }
  else if (t >= 23.85 && t < 29.8) { S.dropped.visible = true; S.dropped.position.set(4.15, 1.3, 5.5); S.dropped.rotation.set(0.42, 0.2, -0.08); }
  else S.dropped.visible = false;
  crew(A, t, dt, now);
  // effects
  S.clumps(S.tosses.filter(e => e.t < 23.8), t);
  const mugOn = S.H.P.mug.visible ? 1 : 0; S.steam(F.wpos(A, S.H.P.mug), t, mugOn);
  S.hit([5.25, 1.5, 6.4], t, 25.8, 0.8, 2.4, [-0.4, 0, -3.2]);
  S.poof([5.0, 0.35, 4.4], t, 26.18, 0.8, 1.8);
  // camera
  F.camera(A, SH, t);
  // ---------- 2D ----------
  F.pop('#title', t, 0.25, 4.45, 'up', 0.7);
  F.show('#ro', t > 0.6 && t < 9.05 ? 1 : 0);
  F.pop('#ro1', t, 0.7, 9.05, 'left'); F.pop('#ro2', t, 3.2, 9.05, 'left'); F.pop('#ro3', t, 4.9, 9.05, 'left'); F.pop('#ro4', t, 5.0, 9.05, 'left');
  F.$('#ro4').textContent = Math.round(lerp(4, 14, hk)) + ' cm';
  const cards = [['#k1', 12.7, 13.68, () => F.wpos(A, S.H.P.head)], ['#k2', 25.0, 26.05, () => new A.T.Vector3(px - 1.5, 2.9, l.lane)], ['#k3', 27.6, 29.75, () => new A.T.Vector3(A.crew[0].g.position.x, 1.95, A.crew[0].g.position.z)], ['#k4', 34.3, 36.35, () => F.wpos(A, S.H.P.head)]];
  let ptr = null;
  cards.forEach(([id, a, b, at]) => { const k = F.pop(id, t, a, b, 'left'); if (t >= a && t <= b) ptr = { el: F.$(id), k, o: 1 - clamp((t - (b - 0.25)) / 0.25), at: at() }; });
  const svg = F.$('#ptr');
  if (ptr && ptr.k > 0.6) { const r = ptr.el.getBoundingClientRect(), p = F.proj(A, ptr.at.x, ptr.at.y + 0.32, ptr.at.z); const ax = r.left + Math.min(r.width - 40, Math.max(60, p.x - r.left)), ay = r.bottom;
    const pl = F.$('#pl'); pl.setAttribute('x1', ax); pl.setAttribute('y1', ay); pl.setAttribute('x2', p.x); pl.setAttribute('y2', p.y - 18);
    ['#pc', '#pd'].forEach(s => { F.$(s).setAttribute('cx', p.x); F.$(s).setAttribute('cy', p.y); });
    svg.style.opacity = ptr.o * clamp((ptr.k - 0.6) / 0.3); } else svg.style.opacity = 0;
  F.pop('#ch1', t, 29.9, 33.7, 'left'); F.pop('#ch2', t, 30.5, 33.7, 'left'); F.pop('#ch3', t, 31.6, 33.7, 'left');
  const tlOn = (t > 21.75 && t < 24.0) || (t > 29.85 && t < 33.75); F.show('#tl', tlOn ? 1 : 0); F.$('#tlx').textContent = t < 27 ? 'TIME-LAPSE ×4' : 'TIME-LAPSE ×8'; F.$('#tl i').style.opacity = Math.sin(t * 9) > 0 ? 1 : 0.2;
  // crack burst at the lower back
  const cr = F.$('#crack'); if (t > 19.75 && t < 20.7) { const b = F.wpos(A, S.H.P.body), p = F.proj(A, b.x - 0.25, b.y + 0.15, b.z - 0.2); const k = lin(19.75, 19.95, t), o = 1 - lin(20.45, 20.7, t);
    cr.style.display = ''; cr.style.opacity = o; cr.style.transform = `translate(${p.x}px,${p.y}px) scale(${0.3 + 0.7 * back(k)}) rotate(${-8 + Math.sin(t * 40) * 3}deg)`; } else cr.style.display = 'none';
  cap(t);
  F.show('#cap', t < 39.2 ? 1 : 0);
  // end card
  const e = lin(39.05, 39.4, t); F.show(end, e); end.style.display = e > 0 ? 'flex' : 'none';
  [['#e1', 39.2], ['#e2', 39.4], ['#e3', 40.4], ['#e4', 44.1], ['#e5', 44.9], ['#e6', 45.4]].forEach(([s, a]) => { const k = clamp((t - a) / 0.42); const n = F.$(s); n.style.opacity = Math.min(1, k * 2); n.style.transform = `scale(${0.4 + 0.6 * back(k)})`; });
  if (t > 39.7) F.$('#e1').style.transform = `scale(1) rotate(${Math.sin((t - 39.7) * 2.2) * 3}deg)`;
  eflakes.forEach(o => { const y = (o.y + o.v * t) % 1960 - 20; const x = o.x + Math.sin(t * 1.2 + o.d) * 18; o.f.style.transform = `translate(${x}px,${y}px)`; });
};
})();
