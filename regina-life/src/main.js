import * as THREE from 'three';
import './style.css';
import './theme.css';
import './ui/amazing.css';
import { Store } from './core/store.js';
import * as G from './core/game.js';
import { fmtMoney } from './core/ledger.js';
import { reginaClock, seasonOf, sunTimes, hoursLabel } from './core/time.js';
import { dayTally } from './core/goodnight.js';
import { moodlets } from './core/moodlets.js';
import { residentsAt } from './core/routines.js';
import { collectRent } from './core/lodger.js';
import { bundledLook, bundleWeather, bundleGaps, dressedWarm } from './core/bundle.js';
import { ACTIVITY_POSE, GIG_POSE } from './player/poses.js';
import { homeLots, currentLot } from './core/homeLots.js';
import { rollBackground, applyBackground, collectAllowance } from './core/background.js';
import { INTERESTS, sanitizeProfile, interestHeadStart, claimDream, dreamStatus } from './core/profile.js';
import { HOME_LOTS } from './data/homeLots.js';
import { CRAFTS, marketOpen, craftPrice, makeCraft, sellCraft, sanitizeCrafts, STALL_DAILY_CAP } from './core/stall.js';
import { RES_BY_ID } from './data/residents.js';
import { fetchWeather, simulateWeather } from './core/weather.js';
import { CONTACTS } from './data/contacts.js';
import { JOBS } from './data/jobs.js';
import { buildCity } from './world/city.js';
import { Atmosphere } from './world/sky.js';
import { glowTexture, signTexture } from './world/textures.js';
import { buildInterior } from './world/interiors.js';
import { Pedestrians } from './world/npcs.js';
import { Vignettes } from './world/vignettes.js';
import { activeVignettes } from './core/vignettes.js';
import { DISTRICTS, POIS, poiById } from './world/cityData.js';
import { Input, mountJoystick } from './player/input.js';
import { PlayerController } from './player/controller.js';
import { CameraRig } from './player/cameraRig.js';
import { Phone } from './ui/phone.js';
import { Panels } from './ui/panels.js';
import { MapView } from './ui/map.js';
import { Audio } from './ui/audio.js';
import { makeJuice } from './ui/juice.js';
import { Ambience } from './ui/ambience.js';
import { ICON } from './ui/icons.js';
import { Hub } from './ui/hub.js';
import { rollEvent, resolveEvent, choiceAvailable, EVENT_BY_ID } from './core/events.js';
import { generateNews } from './core/news.js';
import { expireAds, adQuote, activeAd } from './core/ads.js';
import * as SOC from './core/social.js';
import * as POL from './core/politics.js';
import * as H from './core/home.js';
import { planMove, upgradeHome } from './core/move.js';
import { lotOf, roomAtFloor } from './core/lot.js';
import { cutSidesFor } from './world/homeWalls.js';
import { HOMES, layoutOf } from './data/homes.js';
import { policyMult } from './core/policy.js';
import { travel, cabFare } from './core/travel.js';
import { Radio } from './ui/radio.js';
import { STATIONS } from './data/radio.js';
import { BuildMode } from './ui/build.js';
import { Catalogue } from './ui/catalogue.js';
import { makeThumbs } from './ui/thumbs.js';
import { Shell, moodOf } from './ui/shell.js';
import { dailyStatus, claimDaily, REWARD_CENTS } from './core/daily.js';
import { updateOnboarding } from './core/onboarding.js';
import { tickErrands } from './core/errands.js';
import { gigConditions, startGig, gigStep, finishGig, abandonGig, currentStep, sanitizeGigs, GIG_REACH } from './core/gigs.js';
import { FirstDay } from './ui/firstday.js';
import { todoStatus, updateTodo, TODO_PAY, TODO_BONUS } from './core/todo.js';
import { muralNames } from './core/sponsors.js';
import { PUMPKIN, PUMPKIN_AREA, pumpkinOn, pumpkinSoon, pumpkinSpots, startHunt, findPumpkin, endHunt, huntToday } from './core/festivals.js';
import { POLICIES, CANDIDATE_BY_ID } from './data/policies.js';
import * as PET from './core/pets.js';
import * as CAR from './core/car.js';
import { Household } from './world/household.js';
import { buildCar } from './world/carModel.js';

const $ = (id) => document.getElementById(id);
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch-mode');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TIPS = ['Regina sits on a flat prairie under big skies — look for the sunsets.', 'Wascana Centre is one of the largest urban parks in North America.', 'Prairie Dollars are fictional. Earn them by working real shifts.', 'Press P for your phone, M for the city map.', 'Dress for the weather — it really does get that cold.', 'Tap a place in Maps to navigate, or hail a Quick Cab.'];
const QUALITY = [
  { name: 'low',    pr: 0.8, shadow: false, smap: 512,  view: 520,  npc: 4 },
  { name: 'medium', pr: 1.0, shadow: true,  smap: 1024, view: 900,  npc: 9 },
  { name: 'high',   pr: 1.5, shadow: true,  smap: 2048, view: 1350, npc: 14 },
  { name: 'ultra',  pr: 2.0, shadow: true,  smap: 2048, view: 1700, npc: 14 },
];

async function boot() {
  const store = new Store();
  const S = () => store.state;
  const loadBar = $('loadbar'), loadTxt = $('loadtxt');
  const progress = async (p, t) => { loadBar.style.width = p + '%'; loadTxt.textContent = t; await frame(); };
  $('loadtip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];

  /* ---------- renderer ---------- */
  const canvas = $('game');
  let renderer;
  // MSAA on phones too: tile-based mobile GPUs resolve it on-chip, and at pixel ratio 1 it is the difference between jaggy and clean (visual audit)
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { loadTxt.textContent = 'WebGL is not available on this device/browser.'; throw e; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Neutral keeps the palette's colours (ACES crushed the darks and pushed pastels to white); PCFSoftShadowMap is gone in three r186, softness comes from shadow.radius
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.25, 4200);
  scene.add(camera);

  let qLevel = isTouch ? 1 : 2; // auto start
  const setQuality = (lvl) => {
    qLevel = Math.max(0, Math.min(QUALITY.length - 1, lvl)); const Q = QUALITY[qLevel];
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q.pr)); renderer.setSize(innerWidth, innerHeight, false);
    atmo.sun.castShadow = Q.shadow; if (atmo.sun.shadow.mapSize.x !== Q.smap) { atmo.sun.shadow.mapSize.set(Q.smap, Q.smap); atmo.sun.shadow.map?.dispose(); atmo.sun.shadow.map = null; }
    city.setViewDistance(Q.view); atmo.viewScale = Math.min(1, Q.view / 1350); ped.limit = Q.npc;
  };
  const applySettings = () => {
    const q = S().settings.quality; if (q !== 'auto') setQuality(QUALITY.findIndex((x) => x.name === q)); else setQuality(isTouch ? 1 : 2);
    rig.autoCenter = S().settings.autoCenter !== false; timeBase = Date.now(); lastEnvAt = 0;
  };

  /* ---------- world ---------- */
  await progress(8, 'Surveying Regina…');
  const atmo = new Atmosphere(scene, renderer);
  await progress(15, 'Raising downtown…');
  const city = buildCity({ quality: isTouch ? 'low' : 'high' });
  scene.add(city.group);
  await progress(55, 'Parking the cars…');
  await city.carsReady;
  await progress(68, 'Waking the pedestrians…');
  const ped = new Pedestrians(scene, { count: 14, temp: 12 }); ped.limit = 14;
  // city scenes (core/vignettes.js): a busker on Scarth St, a reader and a painter in Victoria Park, a neighbour shovelling or raking, a phone call by the Market
  const vig = (() => {
    const bench = (k) => city.interactables.find((i) => i.id === 'vpark_bench_' + k), bs = [0, 1, 2, 3].map(bench).filter(Boolean);
    const pc = bs.length ? { x: bs.reduce((a, b) => a + b.x, 0) / bs.length, z: bs.reduce((a, b) => a + b.z, 0) / bs.length } : { x: -165, z: 55 }, seat = bench(2)?.seat;
    const clear = (sp) => { const v = new THREE.Vector3(sp.x, 0, sp.z); city.colliders.resolve(v, 0.9); return { ...sp, x: v.x, z: v.z }; };   // never inside a tree trunk or a wall
    return new Vignettes(city.group, {
      busker: clear({ x: -96, z: -47, yaw: -Math.PI / 2 }), reader: seat ? { ...seat, sit: true } : null,
      painter: clear({ x: pc.x + 14, z: pc.z, yaw: -Math.PI / 2 }), raker: clear({ x: pc.x - 15, z: pc.z + 3, yaw: Math.PI / 2 }),
      shoveller: clear({ x: -16, z: 8.6, yaw: -Math.PI / 2 }), caller: clear({ x: 47, z: 8.4, yaw: 2.4 }),
    });
  })();
  await progress(78, 'Meeting the locals…');

  const input = new Input(canvas);
  mountJoystick($('joy'), input);
  const player = new PlayerController(scene, S().player.look);
  const rig = new CameraRig(camera); rig.grid = city.colliders;
  const audio = new Audio(() => S().phone.volume);
  const amb = new Ambience(audio, { enabled: () => S().settings.ambience !== false });   // the soundscape starts on the first tap or key (browser rule)
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => amb.start(), { once: true });
  const studio = new THREE.DirectionalLight('#fff0dc', 0); scene.add(studio, studio.target);
  const flash = new THREE.SpotLight('#fff3dc', 0, 45, 0.45, 0.5, 1.3); flash.position.set(0, 1.5, 0); scene.add(flash, flash.target);

  const mapView = new MapView($('minimap'), { mode: 'mini', getState: () => mapState() });
  const fullCanvas = $('map-canvas');
  let mapOpen = false, fullMap = null, mapSel = null;

  let weather = simulateWeather();
  let timeBase = Date.now();
  let timeOverride = null;
  const virtualNow = () => timeOverride ? new Date(timeOverride + (Date.now() - timeBase)) : (S().settings.timeMode === 'fast' ? new Date(timeBase + (Date.now() - timeBase) * 60) : new Date());
  const clock = () => { const d = virtualNow(); return { ...reginaClock(d), date: d }; };
  let env = null, lastEnvAt = 0, lastSeason = '';
  const updateEnv = (force = false) => {
    const now = performance.now(), fast = S().settings.timeMode === 'fast';
    if (!force && now - lastEnvAt < (fast ? 400 : 4000)) return; lastEnvAt = now;
    env = atmo.setTime(virtualNow(), weather); city.setEnvironment(env);
    const treeSeason = (env.snow ?? 0) > 0.5 ? 'winter' : env.season;   // a November snowfall strips the elms too
    if (treeSeason !== lastSeason) { city.recolorTrees(treeSeason); lastSeason = treeSeason; }
    renderer.toneMappingExposure = atmo.exposureBase ?? 1;
    if (homeView && inInterior) { scene.background = homeSky(); homeStage.tint?.(env.night ?? 0); }
    vig.sync(activeVignettes({ hour: clock().hour, temp: weather.temp ?? 10, kind: weather.kind, snow: (env.snow ?? 0) > 0.5, season: env.season }), weather.temp ?? 10);
    ped.setRain(weather.kind === 'rain' || weather.kind === 'storm');
  };
  const refreshWeather = async () => { weather = await fetchWeather(); ped.redress(weather.temp); updateEnv(true); store.commit('weather'); };

  /* ---------- game context shared by UI ---------- */
  const mapState = () => ({ x: player.pos.x, z: player.pos.z, yaw: player.yaw, dest: S().destination, homes: homeLots(S()) });
  let phone, panels, inInterior = null, interior = null, lastDoor = null, gameMode = 'loading', camMode = false, creator = false, fading = false;
  const toast = (msg, type = 'info') => {
    const t = document.createElement('div'); t.className = `toast ${type}`; t.textContent = msg; $('toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3600);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  };
  /* ---------- juice: every payoff answers back (floaters over your head, coins into the wallet, chimes, confetti for firsts) ---------- */
  const juice = makeJuice({ camera, canvas, audio, moneyEl: () => (document.body.classList.contains('shell-on') ? $('tb-money') : $('hud-money')) });
  const headAt = () => new THREE.Vector3(player.pos.x, 2.15, player.pos.z);
  const NEED_NAMES = { energy: 'Energy', hunger: 'Hunger', hygiene: 'Hygiene', fun: 'Fun', mood: 'Mood' };
  const snap = () => ({ needs: { ...S().needs }, skills: { ...S().skills }, bal: S().bank.balance });
  /** Show what just changed since `b` (a snap()): the two biggest need gains, any skill XP or level-up, money in or out. */
  const showGains = (b, at = headAt()) => {
    const s = S(), ds = Object.keys(NEED_NAMES).map((k) => [k, Math.round((s.needs[k] ?? 0) - (b.needs[k] ?? 0))]).filter(([, d]) => d >= 2).sort((x, y) => y[1] - x[1]).slice(0, 2);
    ds.forEach(([k, d], i) => setTimeout(() => juice.floater(`+${d} ${NEED_NAMES[k]}`, at, 'good'), i * 220));
    if (ds.length) { audio.chime('gain'); juice.pulse(hudNeeds); }
    let lvl = false;
    for (const k of Object.keys(G.SKILLS)) {
      const before = G.skillLevel(b.skills?.[k] || 0), after = G.skillLevel(s.skills?.[k] || 0);
      if (after > before) { lvl = true; setTimeout(() => { juice.floater(`${G.SKILLS[k].icon} ${G.SKILLS[k].name} level ${after}!`, at, 'skill', { big: true }); audio.chime('fanfare'); juice.confetti(40); }, 520); }
      else if ((s.skills?.[k] || 0) > (b.skills?.[k] || 0)) setTimeout(() => juice.floater(`${G.SKILLS[k].icon} +${G.SKILLS[k].name}`, at, 'skill'), ds.length * 220);
    }
    const dm = s.bank.balance - b.bal; if (dm > 0) juice.pay(dm, at); else if (dm < 0) juice.spend(-dm);
    return { needs: ds, levelUp: lvl, money: dm };
  };
  const fadeTo = async (on, ms = 450) => { const f = $('fade'); f.style.transitionDuration = ms + 'ms'; f.classList.toggle('on', on); await new Promise((r) => setTimeout(r, ms)); };
  const setDestination = (poi) => {
    S().destination = poi ? { id: poi.id, name: poi.name, x: poi.x, z: poi.z } : null; store.commit('destination');
    if (poi) toast(`Navigating to ${poi.name}`, 'info');
  };
  // Bundle up (core/bundle.js): outdoors in the cold you are DRAWN in the warmest things you own; the saved look never changes
  let drawnKey = JSON.stringify(S().player.look);   // the controller was built with the saved look
  const drawnLook = () => bundledLook(S().player.look, S().wardrobe, { temp: weather.temp, outdoors: gameMode === 'play' && !inInterior && !creator, on: S().settings.bundle !== false });
  /* ---------- who is home with you (pet, partner) and your own car ---------- */
  const household = new Household();
  const livingPartner = () => (['living', 'engaged', 'married'].includes(SOC.loveStage(S())) ? S().partner : null);
  function syncHousehold() { if (inInterior === 'apartment' && interior) household.sync(interior.group, PET.petOf(S()), livingPartner(), interior.spawn ?? { x: 0, z: 0 }); }
  let carModel = null;
  function streetChips() {
    if (inInterior || mapOverview || gameMode !== 'play' || creator) return;
    const c = CAR.carOf(S()); shell.setChips(c ? [{ id: 'drive', icon: player.driving ? '🅿️' : CAR.CARS[c.model].icon, label: player.driving ? 'Park & get out' : 'Drive', on: player.driving }] : [], () => toggleDrive());
  }
  /** Get in or out of your car (G). Only outdoors, in play. */
  function toggleDrive(quiet = false) {
    if (player.driving) {
      player.exitCar(player.grid ?? city.colliders); if (carModel) { scene.remove(carModel.root); carModel.dispose(); carModel = null; }
      rig.targetDist = 6; if (!quiet) { audio.blip('ok'); toast('Parked. Press G to drive again.', 'info'); } streetChips(); return true;
    }
    const c = CAR.carOf(S());
    if (!c) { if (!quiet) toast('No car yet. Buy one in the Autos app on your phone.', 'info'); return false; }
    if (inInterior || fading || creator || camMode || build.active || gameMode !== 'play') { if (!quiet) toast('Head outside to drive.', 'info'); return false; }
    const m = CAR.CARS[c.model]; carModel = buildCar(m.shape, CAR.CAR_COLORS[c.color]); scene.add(carModel.root);
    player.enterCar(carModel, m.speed); rig.targetDist = 11; audio.blip('ok'); if (!quiet) toast(`${m.icon} Vroom! Steer like walking, Shift for a boost, G to park.`, 'good'); streetChips(); return true;
  }
  const rebuildPlayer = (force = true) => { const l = drawnLook(), k = JSON.stringify(l); if (!force && k === drawnKey) return false; drawnKey = k; player.setLook(l); return true; };

  const ctx = {
    store, G, audio, toast, clock, weather: () => weather, refreshWeather, player: () => ({ x: player.pos.x, z: player.pos.z, yaw: player.yaw }),
    mapState, cabFare, setDestination, phone: () => phone, rebuildPlayer, applySettings,
    jobTitle: () => (S().job.active ? JOBS[S().job.active.id].title : ''),
    flushPending: () => G.flushPending(store),
    callLine: (id) => ({ dani: 'Hey you! Have you checked the Jobs app? The Market is hiring — and bring me back a coffee, eh?', mom: "Hi sweetheart, just checking you're eating and dressing warm!", market: 'Prairie Corner Market — your shift is ready whenever you are.', threads: 'Prairie Threads here — we love your style!', bank: 'This is Big Sky Savings. Never share your PIN. Goodbye.' }[id] || 'Hello?'),
    news: () => generateNews({ date: virtualNow(), clock: clock(), weather, season: seasonOf(clock().month), state: S() }),
    adsFocus: null, refreshBillboards: () => city.refreshBillboards(S().ads, Date.now(), policyMult(S(), 'ads')),
    confirm: (title, text, yes, run) => panels.menu(title, text, [{ label: yes, primary: true, run }, { label: 'Cancel' }]),
    isBuilding: () => build.active,
    openMap: () => openFullMap(), startCamera: () => startCamera(),
    resetGame: async () => { await fadeTo(true); store.reset(); location.reload(); },
    quickCab(poi) {
      if (inInterior) { toast('Leave the building first.', 'warn'); return false; }
      const d = Math.hypot(poi.x - player.pos.x, poi.z - player.pos.z);
      if (d < 40) { toast("You're already here!", 'info'); return false; }
      const fare = cabFare(d), r = store.ledger.debit(fare, `Quick Cab to ${poi.name}`, { category: 'travel' });
      if (!r.ok) { toast(r.error, 'warn'); audio.blip('error'); return false; }
      store.commit('bank'); audio.blip('cash');
      (async () => {
        await fadeTo(true); closeMap(); closeMapOverview();
        player.teleport(poi.x, poi.z + 7, Math.PI); player.pos.z = poi.z + 7; city.colliders.resolve(player.pos, 0.5); player.syncRoot();
        rig.snapBehind(player.yaw); rig.snap(player);
        await new Promise((r2) => setTimeout(r2, 350)); await fadeTo(false); toast(`Arrived at ${poi.name} · paid ${fmtMoney(fare)}`, 'good'); G.tally(S(), 'visits'); juice.spend(fare);
      })();
      return true;
    },
    onPhoneToggle: (open) => { document.body.classList.toggle('phone-open', open); },
    hudBanner: (n) => {
      if (phone.isOpen || camMode) return; const b = $('banner'); b.innerHTML = phone.notifHtml(n); b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
      clearTimeout(b._t); b._t = setTimeout(() => (b.hidden = true), 3600); b.onclick = () => { b.hidden = true; phone.open(); phone.openApp(n.app); };
    },
    onPanel: () => {},
    rebuildPlayerLook: rebuildPlayer,
    fx: { juice, snap, gains: (b, at) => showGains(b, at), head: () => headAt() },
    onPet: () => syncHousehold(),
    onCar: () => { if (player.driving) toggleDrive(true); streetChips(); },
    onCooked: () => { if (G.skillLevel(S().skills?.cooking || 0) >= 1) { const n = makeCraft(store, 'baked'); toast(`🥧 You made a batch to sell (${n} ready). Farmers' Market: Wednesdays and Saturdays, 9 to 1.`, 'info'); } },
  };
  const radio = new Radio(audio, { getNews: () => ctx.news() }); ctx.radio = radio; radio.volume = S().radio?.volume ?? 0.7; radio.onVolume = (v) => { S().radio.volume = v; store.commit('phone-quiet'); };
  ctx.startTrip = (destId, mode) => {
    const r = travel(store, destId, mode); if (!r.ok) { toast(r.error, 'warn'); audio.blip('error'); return; }
    audio.blip('cash'); phone.close();
    panels.progress(`${mode === 'flight' ? '✈️ Flying to' : '🚌 Riding to'} ${r.dest.name}…`, 3.5, () => {
      const back = () => toast(`Back in Regina${r.first ? ` · 🎁 ${r.dest.souvenir}` : ''}`, 'good');
      if (!r.event) return back();
      panels.event(r.event, { can: (i) => choiceAvailable(store, r.event, i), pick: (i) => { const x = resolveEvent(store, r.event.id, i); if (x.ok) audio.blip('ok'); return x; }, onClose: back });
    }, { stop: false });
  };
  ctx.moveHome = (id) => moveHome(id);
  /* ---------- Odd Jobs (core/gigs.js): take a gig on the phone, follow the gold marker, press E at each spot, get paid ---------- */
  ctx.gigConditions = () => { const c = clock(); return gigConditions({ season: env?.season ?? seasonOf(c.month), temp: weather.temp ?? 10, kind: weather.kind ?? 'clear', hour: c.hour }); };
  ctx.gigTake = (id) => {
    const r = startGig(store, id, ctx.gigConditions()); if (!r.ok) { toast(r.error, 'warn'); audio.blip('error'); return; }
    audio.chime('gain'); toast(`${r.gig.icon} Odd job: ${r.gig.title}. Follow the gold marker!`, 'good'); phone.close(); if (inInterior) exitInterior(); setDestination(null);
  };
  ctx.gigDrop = () => { if (abandonGig(store).ok) { player.setCarry(false); toast('Odd job dropped. No harm done.', 'info'); } };
  ctx.gigShow = () => { phone.close(); if (inInterior) exitInterior(); const st = currentStep(S()); if (st) toast(`Head to ${st.spot.name || 'the gold marker'}`, 'info'); };
  phone = new Phone($('phone'), ctx);
  panels = new Panels($('panels'), { ...ctx, player: { gesture: (g, d) => player.gesture(g, d), pose: (n, s) => player.pose(n, s) } });
  panels.ctx.rebuildPlayer = rebuildPlayer;

  let homeView = false;
  /* ---------- build mode ---------- */
  // buildTop: how much of the top of the screen the overhead camera must keep clear. Home view wants the top bar and chips; build mode on a multi-room home also the
  // room focus strip. The larger of the two wins, and the Studio (no strip) behaves exactly as it always did.
  let homeTop = 0, stripTop = 0, wallMode = null;   // wallMode: the session's Walls choice ('up' | 'cut' | 'down'); null = the interior's own default. Not saved.
  const applyTop = () => { rig.buildTop = Math.max(homeView ? homeTop : 0, stripTop); };
  // toasts normally start 104 px down (theme.css); while the focus strip is up they start just below it, so a toast never sits on the chips (the strip is 0 high in the Studio)
  const placeToasts = () => { $('toasts').style.top = stripTop > 0 ? `max(calc(104px + var(--safe-t)), ${Math.round(stripTop * innerHeight) + 12}px)` : ''; };
  const build = new BuildMode({ canvas, camera, scene, store, panels, audio, toast, isBlocked: () => phone.isOpen, onLayout: (f, top = 0) => { rig.buildInset = f; stripTop = top; if (build.active) { applyTop(); placeToasts(); } },
    onWallMode: (m) => { wallMode = m; interior?.setWallMode?.(m); },
    onFocus: (id, rect) => rig.setBuildFocus(rect),
    onPlaced: (type, x, z, moved) => {   // a soft material thud and a little pop where it landed (Unpacking-style foley, synthesised)
      const def = H.itemDef(type), cat = def?.cat ?? '', mat = /Plant/i.test(cat) ? 'leafy' : /Kitchen|Bath/i.test(cat) ? 'ceramic' : /Tech|Gym|Fitness/i.test(cat) ? 'metal' : /Sleep|Living|Seat|Sofa|Rug/i.test(cat) ? 'fabric' : 'wood';
      audio.thud(mat); juice.floater(moved ? '✓ Moved' : `✨ ${def?.name ?? 'Placed'}`, new THREE.Vector3(x, 1.2, z), 'good'); juice.haptic(8);
    },
    onStart: () => { rig.mode = 'build'; rig.indoor = true; input.runToggle = false; interior?.setOverhead(true); orbitOn(false); if (interior?.overheadMode) build.setWallMode(interior.overheadMode); },
    onStop: () => {
      stripTop = 0; placeToasts();
      if (homeView) { interior?.setOverhead(true); rig.mode = 'build'; orbitOn(true); homeInsets(); toast('Home saved', 'good'); return; } // back to the live dollhouse view
      interior?.setOverhead(false); rig.endBuild(); rig.mode = 'follow'; rig.targetDist = 3.2; rig.pitch = 0.46; rig.snapBehind(player.yaw); rig.snap(player); camera.fov = 62; camera.updateProjectionMatrix(); toast('Home saved', 'good');
    } });
  /** The Buy tab: a bottom sheet over the Home view / build mode. Pieces you buy are handed to build mode to place. */
  const catalogue = new Catalogue({ store, build, audio, toast, fmtMoney, thumbs: makeThumbs({ size: 160 }), canBuild: () => inInterior === 'apartment',
    onChange: () => build.refresh(), onOpen: (c) => { c.setRoom(build.active ? build.focus : null); buyOpen = true; document.body.classList.add('cat-open'); if (homeView && !build.active) homeInsets(); syncTab(); }, onClose: () => { buyOpen = false; document.body.classList.remove('cat-open'); if (homeView && !build.active) homeInsets(); syncTab(); } });
  build.setCatalogue(catalogue);

  /* ---------- interiors ---------- */
  // Cache: the shops and the gym by kind, the home as `apartment:<layoutId>` (docs/HOMES.md section 6, cache invariant). Only the entry for the layout the save
  // lives in survives: a move, New life, a bad save or a move made while outdoors can never hand the player an interior of the wrong layout.
  const interiors = {};
  const homeKey = () => `apartment:${layoutOf(S()).id}`;
  const interiorKey = (kind) => (kind === 'apartment' ? homeKey() : kind);
  /** Dispose every cached apartment except the one for the current layout (never the one that is on screen: swap first). */
  const dropStaleApartments = () => {
    const keep = homeKey();
    for (const k of Object.keys(interiors)) if (k.startsWith('apartment:') && k !== keep && interiors[k] !== interior) { interiors[k].dispose(); delete interiors[k]; }
  };
  const interiorFor = (kind) => {
    if (kind === 'apartment') { dropStaleApartments(); return (interiors[homeKey()] ||= buildInterior('apartment', { layout: layoutOf(S()) })); }
    return (interiors[kind] ||= buildInterior(kind));
  };
  const ictx = {
    store, game: G, fmt: fmtMoney, audio, fx: ctx.fx, did: (what, id) => ctx.onDid?.(what, id),
    player: { setCarry: (v) => player.setCarry(v), gesture: (g, d) => player.gesture(g, d), sitAt: (s) => player.sitAt(s), pose: (n, s) => player.pose(n, s) },
    ui: {
      toast, menu: (t, tx, b) => panels.menu(t, tx, b), shop: (t, ids, w) => panels.shop(t, ids, w), clothingShop: () => panels.clothingShop(),
      openWardrobe: () => panels.wardrobe(), openFridge: () => panels.fridge(), cook: () => panels.cook(), openApp: (id) => { phone.open(); phone.openApp(id); },
      exitInterior: () => exitInterior(),
      furnitureShop: () => catalogue.open(),
      openStorage: () => catalogue.open('in-storage'),
      build: () => { if (inInterior !== 'apartment') return; phone.close(); build.start(); },
      radioMenu: () => panels.menu('📻 Radio', radio.playing ? `Now playing: ${radio.nowTitle}` : 'Pick a station. The music is generated live in your browser.', [...STATIONS.map((st) => ({ label: `${st.emoji} ${st.name} · ${st.freq}`, run: () => radio.play(st.id) })), { label: '⏹ Turn off', run: () => radio.stop() }]),
      mayorTalk: () => {
        const p = POL.ensurePolitics(store), m = CANDIDATE_BY_ID[p.mayor.id], pol = POLICIES[p.mayor.policy], h = Math.max(0, Math.floor(POL.timeLeft(p, Date.now()) / 3.6e6));
        panels.menu(`${m.emoji} Mayor ${m.name}`, `“${m.slogan}” — Current policy: ${pol.name}: ${pol.effect}. Next election in about ${h} hours.`, [{ label: 'Open Town Hall app', primary: true, run: () => { phone.open(); phone.openApp('townhall'); } }, { label: 'Leave' }]);
      },
      noticeBoard: () => { const p = POL.ensurePolitics(store), pol = POLICIES[p.mayor.policy]; panels.menu('📌 City notices', `• ${pol.icon} ${pol.name}: ${pol.effect}.\n• Election term ${p.term} is under way — vote in the Town Hall app.\n• ${ctx.news()[2]?.title ?? 'Council meets Tuesday.'}`, [{ label: 'Close' }]); },
      activity: (id, how = {}) => {
        const bad = G.activityBlocked(store, id); if (bad) { toast(bad, 'warn'); audio.blip('error'); return; }
        const a = G.ACTIVITIES[id]; startPose(how.pose ?? ACTIVITY_POSE[id], a.secs, how); const b = snap();
        panels.progress(a.label, a.secs, () => { endPose(); const r = id === 'canvass' ? POL.canvass(store) : G.doActivity(store, id, { home: inInterior === 'apartment' }); if (r.ok) { audio.blip('ok'); showGains(b); toast(activityToast(id), 'good'); ctx.onDid?.('activity', id);
          if (id === 'paint') { const n = makeCraft(store, 'painting'); setTimeout(() => toast(`🖼️ A finished painting (${n} ready to sell). Farmers' Market: Wednesdays and Saturdays, 9 to 1, by City Hall.`, 'info'), 900); } } else toast(r.error, 'warn'); }, { onStop: endPose });
      },
      sleep: async () => {
        const n = S().needs; if (n.energy > 85) { toast("You're not tired right now.", 'info'); return; }
        const b = snap(), now = Date.now(), tally = dayTally(S(), now);
        fading = true; await fadeTo(true, 700); const r = G.sleep(store, { home: inInterior === 'apartment' });
        if (!r.ok) { await fadeTo(false, 500); fading = false; toast(r.error, 'warn'); return; }
        // the Goodnight card: the day counted up, then tomorrow's real Regina forecast and what is on (docs/AMAZING.md G9)
        const st = sunTimes(new Date(now + 86400000)), soon = pumpkinSoon(now + 86400000);
        panels.goodnight({ name: S().player.name, tally, tomorrow: weather.tomorrow ?? null, live: !!weather.live, fmt: fmtMoney, sunrise: st.sunrise != null ? `${hoursLabel(st.sunrise)} AM` : null,
          next: soon === 0 ? '🎃 Tomorrow: the Pumpkin Walk in Victoria Park!' : dailyStatus(S(), now + 86400000).ready ? '🎁 A new daily gift stamp is waiting tomorrow.' : null }, async () => {
          audio.chime('gain'); await fadeTo(false, 700); fading = false; toast('You feel well rested.', 'good'); showGains(b); ctx.onDid?.('sleep');
        });
        await fadeTo(false, 400);
      },
    },
  };
  /** Your body during an activity (player/poses.js): turn to the piece, step onto it or sit on it, then hold the pose until the bar fills. */
  function startPose(name, secs, how = {}) {
    if (how.perch) player.perchAt(how.perch); else if (how.seat) player.sitAt(how.seat); else if (how.face) player.face(how.face.x, how.face.z);
    if (name) player.pose(name, secs + 0.5); else player.gesture('use', secs);
  }
  function endPose() { player.endPose(); if (player.sitting?.perch) player.standUp(); }   // step off the treadmill; a bench or the bike you leave yourself
  const activityToast = (id) => ({ shower: 'Fresh as a prairie breeze 🚿', tv: 'That was a good episode 📺', read: 'You learned something 📖', treadmill: 'Great run! +Fitness 💪', weights: 'Solid set! +Fitness 💪', yoga: 'So zen 🧘', piano: 'Lovely tune 🎹', paint: 'A little masterpiece 🎨', gaming: 'Good game! 🎮', water: 'Hydrated 💧', canvass: 'Flyers gone — your candidate thanks you 🗳️' })[id] || 'Done';
  /**
   * Put `next` on screen as the interior the player is in (enterInterior) or is being moved into (moveHome): scene, collision, camera limits, and for a home its
   * furniture and paint, the overhead/wall mode, build mode's grid, the Home stage and the overhead camera frame. Whatever interior was attached before is taken
   * off the scene (the caller disposes it if it is not cached any more).
   */
  function attachInterior(next) {
    const prev = interior;
    if (prev && prev !== next) { prev.group.userData.tvOff?.(); scene.remove(prev.group); }
    interior = next; scene.add(next.group);
    player.bounds = next.bounds; player.grid = next.colliders; rig.grid = next.colliders; rig.bounds = next.bounds; rig.indoor = true;
    if (next.kind !== 'apartment') return;
    const lot = lotOf(next.layout), multi = next.rooms.length > 1;
    next.setHome(S().home);
    if (multi && wallMode) next.setWallMode(wallMode);          // the session's Walls choice survives a move (never applied to the Studio: its overhead view is 'up')
    next.setOverhead(homeView || build.active);
    if (homeView && !build.active) orbitOn(true);
    build.setLayout(next.layout); build.setWallMode(next.overheadMode);
    homeStage.fit(lot.yardRect ?? lot.bbox); rig.setBuildFrame(lot.bbox); rig.setBuildFocus(null);
  }
  async function enterInterior(kind, door) {
    if (fading || inInterior) return; if (player.driving) toggleDrive(true); fading = true; lastDoor = door;
    await fadeTo(true, 380);
    const repaired = kind === 'apartment' ? H.repairHome(store) : 0;
    const next = interiorFor(kind); inInterior = kind;
    city.group.visible = false; ped.setVisible(false);
    setIndoor(true); rebuildPlayer(false);
    attachInterior(next);
    player.teleport(next.spawn.x, next.spawn.z, next.spawn.yaw);
    if (kind === 'apartment') { household.clear(); syncHousehold(); }
    if (!S().job.shift) next.resetTask();
    if (repaired) toast(`Some furniture was blocking the way — ${repaired} piece${repaired > 1 ? 's' : ''} moved to storage.`, 'info');
    rig.targetDist = 3.2; rig.pitch = 0.46; rig.snapBehind(next.spawn.yaw); rig.snap(player);
    await new Promise((r) => setTimeout(r, 120)); await fadeTo(false, 380); fading = false;
    toast(({ market: 'Prairie Corner Market', threads: 'Prairie Threads', apartment: layoutOf(S()).title, gym: 'Prairie Fitness', cityhall: 'Regina City Hall' })[kind], 'info');
    if (kind !== 'apartment') G.tally(S(), 'visits');
  }
  async function exitInterior() {
    if (fading || !inInterior) return; const wasHome = inInterior === 'apartment'; if (homeView) setHomeView(false); fading = true; await fadeTo(true, 380);
    interior.group.userData.tvOff?.(); household.clear(); scene.remove(interior.group); interior = null; inInterior = null;
    city.group.visible = true; ped.setVisible(true); setIndoor(false); rebuildPlayer(false); bundleHint();
    player.bounds = null; player.grid = city.colliders; rig.grid = city.colliders; rig.indoor = false; rig.bounds = null; rig.targetDist = 6; rig.pitch = 0.28;
    const d = wasHome && HOME_DOORS[layoutOf(S()).id] ? homeDoor() : lastDoor ?? (wasHome ? homeDoor() : null); const out = d ? { x: d.x, z: d.z, yaw: Math.atan2(d.nx, d.nz) } : { x: city.spawn.x, z: city.spawn.z, yaw: 0 };
    player.teleport(out.x + d.nx * 0.8, out.z + d.nz * 0.8, out.yaw); rig.snapBehind(out.yaw); rig.snap(player); streetChips();
    await new Promise((r) => setTimeout(r, 120)); await fadeTo(false, 380); fading = false;
  }
  /**
   * Move up to a bigger home (docs/HOMES.md section 6, in this order): refuse politely, fade out, build the new interior BEFORE paying (so a failed build costs
   * nothing), pay and change the save in one go (upgradeHome), then swap the interior if the player is standing in the apartment (otherwise the new interior just waits
   * in the cache for the next enterInterior), fade back in, say where you live now. Returns true when the move happened.
   */
  async function moveHome(tierId) {
    if (fading || creator || camMode || build.active || gameMode !== 'play') { toast('Not right now.', 'warn'); return false; }
    const plan = planMove(S(), tierId); if (!plan.ok) { toast(plan.error, 'warn'); audio.blip('error'); return false; }
    fading = true; phone.close(); panels.close(); catalogue.close(); closeMap(); closeMapOverview();
    let moved = null;
    try {
      await fadeTo(true, 450);
      const next = buildInterior('apartment', { layout: HOMES[tierId] });
      const r = upgradeHome(store, tierId);
      if (!r.ok) { next.dispose(); toast(r.error, 'warn'); audio.blip('error'); return false; }
      const key = homeKey(); interiors[key]?.dispose(); interiors[key] = next;       // the cache holds exactly one apartment: the new layout's
      if (inInterior === 'apartment') {
        attachInterior(next);                                                         // takes the old interior off the scene
        player.teleport(next.spawn.x, next.spawn.z, next.spawn.yaw); rig.snapBehind(next.spawn.yaw); rig.snap(player);
        if (homeView) { homeInsets(); rig.snapBuild(player); }                        // the dollhouse camera jumps to its new frame behind the fade
      }
      dropStaleApartments();                                                          // the old layout's interior (now off the scene) or a stale one from before a move made outdoors
      audio.blip('cash'); moved = r;
      return true;
    } finally {
      await fadeTo(false, 450); fading = false;
      if (moved) toast(`${moved.title} · paid ${fmtMoney(moved.price)}`, 'good');
    }
  }
  function setIndoor(on) {
    atmo.indoor = on;
    atmo.dome.visible = !on; atmo.stars.visible = !on; atmo.moon.visible = !on; atmo.clouds.forEach((c) => (c.visible = !on));
    if (atmo.precip) atmo.precip.visible = !on;
    atmo.sun.visible = !on;
    if (on) { atmo.setTime(virtualNow(), weather); scene.background = homeView ? homeSky() : new THREE.Color('#181a20'); scene.fog.near = 400; scene.fog.far = 900; }
    else { updateEnv(true); atmo.moon.visible = (env?.night ?? 0) > 0.05; }
    document.body.classList.toggle('indoors', on);
  }

  /** Do the current gig step where you stand: a short timed action (shovel, rake, play a set) or an instant one (pick up, drop off). */
  function doGigStep() {
    const st = currentStep(S()); if (!st) return;
    const advance = () => {
      const g0 = sanitizeGigs(S().gigs).active, r = gigStep(store, { x: player.pos.x, z: player.pos.z });
      if (!r.ok) { toast(r.error, 'warn'); return; }
      if (g0?.kind === 'delivery' && r.step === 1) player.setCarry(true);
      if (!r.done) { juice.floater(`✓ ${r.step}/${r.total}`, headAt(), 'good'); audio.chime('pop'); const nx = currentStep(S()); if (nx) toast(nx.label, 'info'); return; }
      const f = finishGig(store, ctx.gigConditions()); player.setCarry(false);
      if (!f.ok) { toast(f.error, 'warn'); return; }
      juice.pay(f.total, headAt(), f.tip ? '(with a tip!)' : ''); audio.chime('gain'); player.gesture('cheer', 1.6);
      if ((S().stats?.gigs ?? 0) === 1) { juice.confetti(60); audio.chime('fanfare'); }
      toast(`${f.title}: done! +${fmtMoney(f.total)}${f.tip ? ` (incl. a ${fmtMoney(f.tip)} tip)` : ''}`, 'good'); ctx.onDid?.('gig', f.kind);
    };
    if (st.hold > 0) { const kind = sanitizeGigs(S().gigs).active?.kind; startPose(GIG_POSE[kind] ?? null, st.hold); panels.progress(st.label.replace(/\s*\(\d\/\d\)$/, '') + '…', st.hold, () => { endPose(); advance(); }, { onStop: endPose }); } else advance();
  }
  // the gold marker over the current gig spot: a light column you can see from blocks away, a ring on the ground, a bobbing cone
  const gigMark = new THREE.Group(); gigMark.visible = false; scene.add(gigMark);
  {
    const gold = new THREE.MeshBasicMaterial({ color: '#ffc83d', transparent: true, opacity: 0.85, depthWrite: false });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd257', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); col.position.y = 20;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.0, 40).rotateX(-Math.PI / 2), gold); ring.position.y = 0.12;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 16).rotateX(Math.PI), gold); cone.position.y = 3; cone.name = 'cone';
    gigMark.add(col, ring, cone);
  }
  // a walking buddy for dog-walking gigs: a little low-poly pup that trots after you (it belongs to a labelled NPC neighbour)
  const dog = new THREE.Group(); dog.visible = false; scene.add(dog);
  {
    const fur = new THREE.MeshStandardMaterial({ color: '#b8834f', roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 0.9 });
    const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; dog.add(b); return b; };
    box(0.32, 0.26, 0.62, fur, 0, 0.42, 0); box(0.28, 0.26, 0.3, fur, 0, 0.62, 0.36); box(0.16, 0.12, 0.14, dark, 0, 0.58, 0.55);
    for (const s2 of [-1, 1]) box(0.07, 0.14, 0.1, dark, s2 * 0.11, 0.8, 0.32);
    dog.userData.legs = [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]].map(([x, z]) => box(0.08, 0.3, 0.08, fur, x, 0.15, z));
    dog.userData.tail = box(0.06, 0.06, 0.26, fur, 0, 0.56, -0.38); dog.userData.t = 0;
  }
  const updateGigWorld = (dt) => {
    const a = gameMode === 'play' && !inInterior ? sanitizeGigs(S().gigs).active : null, st = a && a.step < a.steps.length ? a.steps[a.step] : null;
    gigMark.visible = !!st; if (st) { gigMark.position.set(st.spot.x, 0, st.spot.z); const c = gigMark.getObjectByName('cone'); c.position.y = 3 + Math.sin(performance.now() / 300) * 0.25; c.rotation.y += dt * 2; }
    const walking = !!a && a.kind === 'dogwalk' && a.step >= 1 && a.step < a.steps.length;
    if (walking && !dog.visible) { dog.visible = true; dog.position.set(player.pos.x - 1, 0, player.pos.z - 1); }
    if (!walking) dog.visible = false;
    if (dog.visible) {
      const want = new THREE.Vector3(player.pos.x - Math.sin(player.yaw) * 1.3 - Math.cos(player.yaw) * 0.6, 0, player.pos.z - Math.cos(player.yaw) * 1.3 + Math.sin(player.yaw) * 0.6);   // on your leash side
      const dx = want.x - dog.position.x, dz = want.z - dog.position.z, d = Math.hypot(dx, dz), sp = Math.min(d * 3, 9);
      if (d > 0.05) { dog.position.x += (dx / d) * sp * dt; dog.position.z += (dz / d) * sp * dt; dog.rotation.y = Math.atan2(dx, dz); }
      dog.userData.t += dt * (2 + sp * 2); const k = Math.min(1, sp / 2);
      dog.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(dog.userData.t + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.6 * k));
      dog.userData.tail.rotation.y = Math.sin(performance.now() / 120) * 0.6;
    }
    // the leash: a soft sagging line from your hand to the collar
    const hand = dog.visible ? player.char.propAt('leash', _v1) : null; leash.visible = !!hand;
    if (hand) {
      const cx = dog.position.x + Math.sin(dog.rotation.y) * 0.42, cz = dog.position.z + Math.cos(dog.rotation.y) * 0.42, p = leash.geometry.attributes.position;
      for (let i = 0; i < 12; i++) { const u = i / 11; p.setXYZ(i, hand.x + (cx - hand.x) * u, hand.y + (0.66 - hand.y) * u - Math.sin(u * Math.PI) * 0.22, hand.z + (cz - hand.z) * u); }
      p.needsUpdate = true; leash.geometry.computeBoundingSphere();
    }
  };
  const _v1 = new THREE.Vector3();
  const leash = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)), new THREE.LineBasicMaterial({ color: '#d9433a' }));
  leash.visible = false; leash.frustumCulled = false; scene.add(leash);
  /** What your hands are busy with when nothing else is going on: the phone, a leash, an umbrella in the rain, or dancing to the radio at home. */
  const wantHold = () => {
    if (gameMode !== 'play' || creator || camMode) return null;
    if (phone?.isOpen) return 'phone';
    if (dog.visible) return 'leash';
    if (!inInterior && (weather.kind === 'rain' || weather.kind === 'storm')) return 'umbrella';
    if (inInterior === 'apartment' && radio.playing) return 'dance';
    return null;
  };

  /* ---------- the Pumpkin Walk (core/festivals.js): jack-o'-lanterns in Victoria Park, 29-31 October, a 90-second hunt ---------- */
  const pumpkins = new THREE.Group(); pumpkins.visible = false; scene.add(pumpkins);
  const pumpkinFace = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffd36b';
    g.beginPath(); g.moveTo(30, 52); g.lineTo(50, 52); g.lineTo(40, 34); g.fill(); g.beginPath(); g.moveTo(78, 52); g.lineTo(98, 52); g.lineTo(88, 34); g.fill();
    g.beginPath(); g.moveTo(26, 74); for (let i = 0; i <= 8; i++) g.lineTo(26 + i * 9.5, i % 2 ? 98 : 80); g.lineTo(102, 74); g.closePath(); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  let pumpkinYear = -1, huntSpots = [];
  const buildPumpkins = (year) => {
    pumpkins.clear(); huntSpots = pumpkinSpots(year); pumpkinYear = year;
    const skin = new THREE.MeshStandardMaterial({ color: '#f28a1e', roughness: 0.7 }), stemM = new THREE.MeshStandardMaterial({ color: '#4f7a2e', roughness: 0.9 }), face = new THREE.MeshBasicMaterial({ map: pumpkinFace, transparent: true, depthWrite: false });
    const body = new THREE.SphereGeometry(0.55, 18, 12).scale(1, 0.78, 1), stem = new THREE.CylinderGeometry(0.06, 0.09, 0.28, 8), faceG = new THREE.PlaneGeometry(0.8, 0.8);
    for (const p of huntSpots) {
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(PUMPKIN_AREA.cx - p.x, PUMPKIN_AREA.cz - p.z); g.userData.i = p.i;
      const b = new THREE.Mesh(body, skin); b.position.y = 0.43; b.castShadow = true; const st = new THREE.Mesh(stem, stemM); st.position.y = 0.9; const f = new THREE.Mesh(faceG, face); f.position.set(0, 0.45, 0.52);
      g.add(b, st, f); pumpkins.add(g);
    }
    // the sign at the plaza's east path: start the hunt here
    const sg = new THREE.Group(); sg.position.set(PUMPKIN_AREA.cx + 12, 0, PUMPKIN_AREA.cz - 12);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const g2 = cv.getContext('2d'); g2.fillStyle = '#2b1d3a'; g2.fillRect(0, 0, 512, 192); g2.fillStyle = '#ff9a3d'; g2.font = '800 54px "Plus Jakarta Sans",system-ui,sans-serif'; g2.textAlign = 'center'; g2.fillText('🎃 PUMPKIN WALK', 256, 82); g2.fillStyle = '#fff'; g2.font = '700 26px system-ui,sans-serif'; g2.fillText('Find all nine in 90 seconds!', 256, 140);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: tx })); board.position.y = 2.1; board.rotation.y = Math.PI * 0.75;
    for (const sx of [-1.4, 1.4]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), stemM); post.position.set(sx * Math.cos(Math.PI * 0.75), 1.35, -sx * Math.sin(Math.PI * 0.75)); sg.add(post); }
    sg.add(board); pumpkins.add(sg); pumpkins.userData.sign = { x: sg.position.x - 1.5, z: sg.position.z + 1.5 };
  };
  /** Pumpkin Walk prompts: the sign (start), and during a hunt every pumpkin you have not found yet. */
  const pumpkinInteractables = () => {
    if (!pumpkins.visible) return [];
    const now = Date.now(), h = huntToday(S(), now), live = h && !h.done && now - h.startedAt <= PUMPKIN.secs * 1000, out = [];
    if (!live) out.push({ id: 'pumpkin-sign', x: pumpkins.userData.sign.x, z: pumpkins.userData.sign.z, radius: 3.5, label: h?.done ? 'Pumpkin Walk (come back tomorrow)' : '🎃 Start the Pumpkin Walk hunt (90 s)', run: () => {
      const r = startHunt(store); if (!r.ok) { toast(r.error, 'info'); return; } audio.chime('fanfare'); toast('Go! Nine carved pumpkins are hiding round Victoria Park. 90 seconds!', 'good'); } });
    else for (const p of huntSpots) if (!h.found.includes(p.i)) out.push({ id: 'pumpkin-' + p.i, x: p.x, z: p.z, radius: PUMPKIN.reach, label: '🎃 Found one!', run: () => {
      const r = findPumpkin(store, p.i, { x: player.pos.x, z: player.pos.z }); if (!r.ok) { toast(r.error, 'warn'); return; }
      audio.chime('gain'); juice.floater(`🎃 ${r.found}/${r.total}`, new THREE.Vector3(p.x, 1.4, p.z), 'good'); if (r.found >= r.total) finishPumpkins(); } });
    return out;
  };
  const finishPumpkins = () => {
    const r = endHunt(store); if (!r.ok) return;
    if (r.pay) juice.pay(r.pay, headAt()); if (r.found >= PUMPKIN.count) { juice.confetti(90); audio.chime('fanfare'); player.gesture('cheer', 1.8); }
    toast(r.found >= PUMPKIN.count ? `All nine! +${fmtMoney(r.pay)}${r.prize ? ' and the Pumpkin Walk toque (check your wardrobe)' : ''}` : `Time! You found ${r.found} of ${PUMPKIN.count}. +${fmtMoney(r.pay)}`, 'good');
  };
  const updatePumpkins = () => {
    const now = virtualNow().getTime(), on = gameMode === 'play' && !inInterior && pumpkinOn(now);
    if (on) { const y = +new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/Regina' }).slice(0, 4); if (y !== pumpkinYear) buildPumpkins(y); }
    pumpkins.visible = on;
    const h = on ? huntToday(S(), Date.now()) : null, live = h && !h.done;
    if (live) {   // hide the ones you found; the clock runs out on its own
      for (const g of pumpkins.children) if (g.userData.i != null) g.visible = !h.found.includes(g.userData.i);
      if (PUMPKIN.secs - (Date.now() - h.startedAt) / 1000 <= 0) finishPumpkins();   // the HUD chip is drawn by updateHud
    } else if (on) for (const g of pumpkins.children) g.visible = true;
  };
  /** A note from Dani when the Pumpkin Walk is coming (or on), once a year. */
  const tellFestival = () => {
    const now = virtualNow().getTime(), k = pumpkinSoon(now); if (k == null) return;
    const year = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/Regina' }).slice(0, 4), f = (S().festivals ||= {}), told = (f.told ||= []);
    if (told.includes('pumpkin:' + year)) return; told.push('pumpkin:' + year);
    G.receiveMessage(store, 'dani', k === 0 ? 'The Pumpkin Walk is ON in Victoria Park! 🎃 Nine carved pumpkins, 90 seconds. Bet you can\'t find them all.' : `Pumpkin Walk in Victoria Park in ${k} day${k > 1 ? 's' : ''} (29 to 31 Oct)! 🎃 They hide nine carved pumpkins. Wanna go?`);
  };

  /* ---------- breath in the cold: little puffs at your mouth below 0 °C (docs/AMAZING.md D10) ---------- */
  const breathTex = glowTexture(), puffMat = () => new THREE.SpriteMaterial({ map: breathTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  const puffs = Array.from({ length: 5 }, () => { const sp = new THREE.Sprite(puffMat()); sp.visible = false; sp.userData.t = 9; scene.add(sp); return sp; });
  let puffT = 0, puffI = 0;
  const updateBreath = (dt) => {
    const cold = gameMode === 'play' && !inInterior && (weather.temp ?? 10) < 0;
    puffT -= dt;
    if (cold && puffT <= 0) {
      puffT = 1.4 + Math.random() * 0.8; const sp = puffs[puffI++ % puffs.length], fx = Math.sin(player.yaw), fz = Math.cos(player.yaw), hy = player.sitting ? 1.2 : 1.6;
      sp.position.set(player.pos.x + fx * 0.22, hy, player.pos.z + fz * 0.22); sp.userData.t = 0; sp.userData.v = [fx * 0.25, 0.18, fz * 0.25]; sp.visible = true;
    }
    for (const sp of puffs) {
      if (!sp.visible) continue; const t = (sp.userData.t += dt), k = t / 1.3;
      if (k >= 1) { sp.visible = false; continue; }
      sp.position.x += sp.userData.v[0] * dt; sp.position.y += sp.userData.v[1] * dt; sp.position.z += sp.userData.v[2] * dt;
      sp.scale.setScalar(0.12 + k * 0.45); sp.material.opacity = Math.sin(Math.PI * k) * (weather.temp < -15 ? 0.75 : 0.55);
    }
  };

  /* ---------- your home's front door (data/homeLots.js): the Lofts for the Studio, Cathedral Court for the One-bedroom, a house by the lake for the Bungalow ---------- */
  const HOME_DOORS = Object.fromEntries(['onebed', 'bungalow'].map((id) => [id, { ...HOME_LOTS[id].door, name: `${HOME_LOTS[id].building} (Home)` }]));
  function homeDoor() { const d = HOME_DOORS[layoutOf(S()).id]; return d ?? { x: poiById.lofts.x, z: poiById.lofts.z, nx: 0, nz: -1, name: 'Dewdney Lofts (Home)' }; }   // the Lofts door faces north, onto Victoria Ave
  const homeSign = new THREE.Group(); homeSign.visible = false; scene.add(homeSign);
  {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), new THREE.MeshStandardMaterial({ color: '#5b4330' })); post.position.y = 0.55;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.34), new THREE.MeshStandardMaterial({ color: '#c8714d', roughness: 0.6 })); box.position.y = 1.25;
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.08), new THREE.MeshStandardMaterial({ color: '#ffc83d' })); flag.position.set(0.27, 1.38, 0);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const g = cv.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#12202a'; g.font = '800 44px "Plus Jakarta Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('🏡 HOME', 128, 64);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), new THREE.MeshBasicMaterial({ map: tx })); sign.position.set(0, 1.9, 0);
    homeSign.add(post, box, flag, sign);
  }
  /* ---------- Cathedral Court: the One-bedroom's walk-up gets a real front door, a green awning and its name over the door ---------- */
  {
    const L = HOME_LOTS.onebed, g = new THREE.Group(); g.position.set(L.face.x, 0, L.face.z); g.rotation.y = Math.atan2(L.door.nx, L.door.nz); scene.add(g);   // local +z points out of the wall
    const m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
    const add = (geo, mat, x, y, z) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
    add(new THREE.BoxGeometry(2.6, 3.1, 0.3), m('#2a2420'), 0, 1.55, 0.12); add(new THREE.BoxGeometry(1.9, 2.7, 0.1), m('#7b4a2c'), 0, 1.38, 0.3);
    add(new THREE.BoxGeometry(0.08, 0.08, 0.12), m('#d9b44a', { metalness: 0.7, roughness: 0.3 }), 0.7, 1.3, 0.38);
    add(new THREE.BoxGeometry(3.6, 0.2, 1.7), m('#2e7d5b'), 0, 3.35, 0.85); add(new THREE.BoxGeometry(3.2, 0.16, 1.1), m('#cfc8b6'), 0, 0.08, 0.6);
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.16, 12, 8), m('#fff2c4', { emissive: '#ffd27a', emissiveIntensity: 1.1 }), s * 1.55, 2.55, 0.42);
    const t = signTexture('CATHEDRAL COURT', { accent: '#2e7d5b', sub: 'Apartments · Unit 3B' });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25, roughness: 0.6 })); sign.position.set(0, 4.7, 0.32); g.add(sign);
  }
  /* ---------- For Sale signs on the homes you could move up to: walk up and press E to see it in the Homes app ---------- */
  const saleSigns = {};
  for (const id of ['onebed', 'bungalow']) {
    const L = HOME_LOTS[id], d = L.door, g = new THREE.Group(); g.visible = false; scene.add(g);
    g.position.set(d.x - d.nz * 2.4 + d.nx * 0.6, 0, d.z + d.nx * 2.4 + d.nz * 0.6); g.rotation.y = Math.atan2(d.nx, d.nz);
    const wood = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.7 });
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.1), wood); post.position.set(-0.75, 0.95, 0); const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.08), wood); arm.position.set(0.05, 1.86, 0);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); board.position.set(0.05, 1.32, 0);
    g.add(post, arm, board); saleSigns[id] = { g, cv, tex, price: -1, lot: L };
  }
  const drawSale = (s, l) => {
    const c = s.cv.getContext('2d'); c.fillStyle = '#c8402f'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#fffaf0'; c.fillRect(14, 14, 484, 292);
    c.fillStyle = '#c8402f'; c.font = '900 76px "Plus Jakarta Sans",system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('FOR SALE', 256, 102);
    c.fillStyle = '#12202a'; c.font = '800 40px "Plus Jakarta Sans",system-ui,sans-serif'; c.fillText(l.building, 256, 168);
    c.font = '800 46px "Plus Jakarta Sans",system-ui,sans-serif'; c.fillStyle = '#1f7a4d'; c.fillText(fmtMoney(l.price), 256, 228);
    c.fillStyle = '#44545f'; c.font = '700 26px "Plus Jakarta Sans",system-ui,sans-serif'; c.fillText(`${l.rooms} rooms · move in from the Homes app`, 256, 278); s.tex.needsUpdate = true;
  };
  /** Keep the doors, signs and labels in step with where you live (after a move, a reset, a load). */
  function syncHomeLots() {
    for (const l of homeLots(S())) { const s = saleSigns[l.id]; if (!s) continue; s.status = l.status; if (l.status === 'sale' && s.price !== l.price) { drawSale(s, l); s.price = l.price; } }
    const dl = city.interactables.find((i) => i.id === 'door_lofts'); if (dl) dl.label = layoutOf(S()).id === 'studio' ? 'Go home: Dewdney Lofts — Unit 204' : 'Dewdney Lofts (you moved out)';
  }
  const saleInteractables = () => Object.entries(saleSigns).filter(([, s]) => s.status === 'sale').map(([id, s]) => ({ id: 'forsale_' + id, x: s.g.position.x, z: s.g.position.z, radius: 2.6, label: `For sale: ${s.lot.building} · see it in the Homes app`, forSale: id }));
  /** The house door as an interactable (outdoors, Bungalow only: the Lofts door is part of the city). */
  const homeDoorInteractable = () => { const d = HOME_DOORS[layoutOf(S()).id]; return d ? { id: 'door_home', kind: 'door', enter: 'apartment', x: d.x, z: d.z, nx: d.nx, nz: d.nz, radius: 3.2, label: `Go home: ${d.name.replace(' (Home)', '')}` } : null; };

  /* ---------- the Farmers' Market stall by City Hall: Wednesdays and Saturdays, 9 to 1 (core/stall.js) ---------- */
  const STALL = { x: -79, z: -7.5 };   // between two boulevard elms on Victoria Ave, a few steps from City Hall
  const stall = new THREE.Group(); stall.visible = false; stall.position.set(STALL.x, 0, STALL.z); scene.add(stall);
  {
    const wood = new THREE.MeshStandardMaterial({ color: '#9a6a3c', roughness: 0.8 }), cloth = new THREE.MeshStandardMaterial({ color: '#2e9f6b', roughness: 0.9 }), white = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.9 });
    const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; stall.add(o); return o; };
    b(3, 0.9, 1, wood, 0, 0.45, 0); for (const sx of [-1.4, 1.4]) for (const sz of [-0.45, 0.45]) b(0.08, 2.4, 0.08, wood, sx, 1.2, sz);
    for (let k = 0; k < 6; k++) b(0.5, 0.06, 1.3, k % 2 ? white : cloth, -1.25 + k * 0.5, 2.45, 0);
    b(0.6, 0.45, 0.05, new THREE.MeshStandardMaterial({ color: '#d98c5f' }), -0.8, 1.15, -0.1).rotation.x = -0.2;   // a painting on show
    for (let k = 0; k < 4; k++) b(0.22, 0.16, 0.22, new THREE.MeshStandardMaterial({ color: '#e8b94a' }), 0.3 + k * 0.28, 0.98, 0.1);   // pies
  }
  const marketWhen = () => { const c = clock(); return { weekday: new Date(Date.UTC(c.year, c.month - 1, c.day)).getUTCDay(), hour: c.hour }; };
  const stallInteractable = () => (stall.visible ? { id: 'stall', x: STALL.x, z: STALL.z + 1.8, radius: 3.6, label: "🧺 Sell at the Farmers' Market stall", run: () => openStall() } : null);
  function openStall() {
    const s = S(), c = sanitizeCrafts(s.crafts), when = marketWhen();
    panels.menu("🧺 Farmers' Market", `Sell what you made. ${c.day === dayKeyNow() ? `${c.sold}/${STALL_DAILY_CAP} sold today.` : `Up to ${STALL_DAILY_CAP} sales a market day.`} Better skills fetch better prices.`, [
      ...Object.entries(CRAFTS).map(([k, d]) => ({ label: `${d.icon} Sell ${d.name.toLowerCase()} · ${fmtMoney(craftPrice(s, k))} (${c[k]} ready)`, primary: c[k] > 0, run: () => {
        const r = sellCraft(store, k, when); if (!r.ok) { toast(r.error, 'warn'); return; }
        juice.pay(r.price, headAt()); audio.chime('gain'); toast(`Sold! +${fmtMoney(r.price)}. ${r.left ? `${r.left} left.` : 'All gone.'}`, 'good'); setTimeout(() => openStall(), 600);
      } })), { label: 'Done' }]);
  }
  const dayKeyNow = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Regina' });

  /* ---------- map ---------- */
  function openFullMap() {
    if (creator || build.active) return; mapOpen = true; $('map-full').classList.add('on'); phone.close();
    fullMap ||= new MapView(fullCanvas, { mode: 'full', getState: mapState, onSelect: (p) => { mapSel = p; renderMapCard(); }, overlays: () => [$('map-close'), document.querySelector('.map-zoom')] });
    fullMap.resize(); fullMap.focus(player.pos.x, player.pos.z, 0.3); fullMap.selected = S().destination?.id ?? null; mapSel = null; $('map-card').hidden = true;
  }
  function closeMap() { mapOpen = false; $('map-full').classList.remove('on'); }
  function renderMapCard() {
    const c = $('map-card'); if (!mapSel) { c.hidden = true; return; }
    const d = Math.hypot(mapSel.x - player.pos.x, mapSel.z - player.pos.z), fare = cabFare(d), isDest = S().destination?.id === mapSel.id;
    c.hidden = false;
    c.innerHTML = `<h3>${esc(mapSel.name)}</h3><p>${d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m'} away · 🚶 ${Math.max(1, Math.round(d / 3.1 / 60))} min walk</p><div class="mc-btns"><button class="btn primary" data-a="nav">${isDest ? 'Stop navigation' : 'Navigate'}</button><button class="btn" data-a="cab" ${fare > S().bank.balance ? 'disabled' : ''}>Quick Cab · ${fmtMoney(fare)}</button></div>`;
  }
  $('map-card').addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a || !mapSel) return;
    if (a === 'nav') { setDestination(S().destination?.id === mapSel.id ? null : mapSel); renderMapCard(); closeMap(); }
    if (a === 'cab') ctx.quickCab(mapSel);
  });
  $('map-close').onclick = closeMap;
  $('mz-in').onclick = () => fullMap.zoomBy(1.4); $('mz-out').onclick = () => fullMap.zoomBy(1 / 1.4); $('mz-me').onclick = () => fullMap.focus(player.pos.x, player.pos.z);

  /* ---------- photo mode ---------- */
  const FILTERS = [['', 'Normal'], ['postcard', '💌 Postcard'], ['vivid', 'Vivid'], ['warm', 'Warm'], ['mono', 'Mono'], ['cool', 'Cool']];
  let filter = '', selfie = false;
  $('cam-filters').innerHTML = FILTERS.map(([k, n]) => `<button data-f="${k}" class="${k === '' ? 'on' : ''}">${n}</button>`).join('');
  $('cam-filters').onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; document.body.className = document.body.className.replace(/filter-\w+/g, '').trim(); if (filter) document.body.classList.add('filter-' + filter); $('cam-filters').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); };
  /** A postcard you can save and share: the shot in a white frame, stamped with the place, the real Regina weather and the date (docs/AMAZING.md). */
  function drawPostcard(g, w, h) {
    const pad = Math.round(Math.min(w, h) * 0.045), band = Math.round(Math.min(h * 0.17, w * 0.3)), ih = h - pad - band;
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h);
    const sw = canvas.width, sh = Math.round((canvas.width * ih) / (w - pad * 2)), sy = Math.max(0, Math.round((canvas.height - sh) / 2));
    g.drawImage(canvas, 0, sy, sw, Math.min(sh, canvas.height), pad, pad, w - pad * 2, ih); g.filter = 'none';
    /** Write `text` at (x, y) no wider than maxW, shrinking the font from `size` until it fits. */
    const fit = (text, x, y, maxW, size, weight, family, color) => { let f = size; do { g.font = `${weight} ${f}px ${family}`; f -= 1; } while (g.measureText(text).width > maxW && f > 8); g.fillStyle = color; g.fillText(text, x, y); };
    const c = clock(), place = inInterior ? 'home sweet home' : hudPlace.textContent || 'Regina', head = 'Fredoka, "Plus Jakarta Sans", system-ui, sans-serif', body = '"Plus Jakarta Sans", system-ui, sans-serif';
    g.textBaseline = 'middle'; g.textAlign = 'left';
    fit(`Greetings from ${place}`, pad, pad + ih + band * 0.36, w - pad * 2, Math.round(band * 0.3), 600, head, '#12202a');
    fit(`${weather.icon} ${weather.temp}° ${weather.text}${weather.live ? '' : ' (simulated)'} · ${c.date.toLocaleDateString('en-CA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Regina' })}`, pad, pad + ih + band * 0.7, w - pad * 2, Math.round(band * 0.16), 700, body, '#44545f');
    // the stamp, on the photo's top-right corner
    const st = Math.round(Math.min(w, h) * 0.2), sx = w - pad - st - pad * 0.4, sy2 = pad * 1.4;
    g.fillStyle = '#fffaf0'; g.fillRect(sx, sy2, st, st * 0.72); g.setLineDash([4, 3]); g.strokeStyle = '#f2a900'; g.lineWidth = 2; g.strokeRect(sx + 4, sy2 + 4, st - 8, st * 0.72 - 8); g.setLineDash([]);
    g.textAlign = 'center'; fit('REGINA', sx + st / 2, sy2 + st * 0.24, st - 16, Math.round(st * 0.2), 800, body, '#168f59'); fit('LIFE', sx + st / 2, sy2 + st * 0.48, st - 16, Math.round(st * 0.2), 800, body, '#f2a900');
  }
  // photo-mode poses: strike one for the shot (player/poses.js); leaving photo mode lets go
  const PHOTO_POSES = [['', '🙂', 'Natural'], ['wave', '👋', 'Wave'], ['cheer', '🙌', 'Cheer'], ['dance', '💃', 'Dance'], ['read', '📖', 'Read'], ['guitar', '🎸', 'Guitar'], ['phone', '📱', 'Phone'], ['umbrella', '☂️', 'Umbrella']];
  const posesRow = document.createElement('div'); posesRow.className = 'cam-poses'; $('camui').appendChild(posesRow);
  posesRow.innerHTML = PHOTO_POSES.map(([id, ic, name]) => `<button type="button" data-pose="${id}" class="${id ? '' : 'on'}">${ic} ${name}</button>`).join('');
  posesRow.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pose]'); if (!b) return; posesRow.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    if (b.dataset.pose) player.pose(b.dataset.pose, 1e6); else player.endPose(); audio.blip('tick');
  });
  function startCamera() { if (creator || camMode || build.active) return; camMode = true; phone.close(); closeMap(); $('camui').hidden = false; document.body.classList.add('hud-hidden'); updateThumb(); toast('Photo mode · drag to frame, scroll to zoom', 'info'); }
  function stopCamera() { camMode = false; player.endPose(); posesRow.querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i === 0)); selfie = false; rig.mode = 'follow'; $('camui').hidden = true; document.body.classList.remove('hud-hidden'); document.body.className = document.body.className.replace(/filter-\w+/g, '').trim(); filter = ''; $('cam-filters').querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i === 0)); }
  function updateThumb() { const p = S().photos[0]; $('cam-thumb').style.backgroundImage = p ? `url(${p.data})` : 'none'; }
  $('cam-close').onclick = stopCamera;
  $('cam-flip').onclick = () => { selfie = !selfie; rig.mode = selfie ? 'selfie' : 'follow'; if (selfie) rig.yaw = player.yaw; else rig.snapBehind(player.yaw); };
  $('cam-hud').onclick = () => $('camui').querySelector('.cam-filters').parentElement.classList.toggle('hidden');
  $('cam-thumb').onclick = () => { stopCamera(); phone.open(); phone.openApp('photos'); };
  $('cam-shutter').onclick = () => {
    renderer.render(scene, camera);
    const w = Math.min(720, canvas.width), h = Math.round((w * canvas.height) / canvas.width), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); try { g.filter = { vivid: 'saturate(1.5) contrast(1.08)', mono: 'grayscale(1) contrast(1.15)', warm: 'sepia(.35) saturate(1.25)', cool: 'saturate(1.1) hue-rotate(12deg)', postcard: 'saturate(1.15)' }[filter] || 'none'; } catch {}
    if (filter === 'postcard') drawPostcard(g, w, h); else g.drawImage(canvas, 0, 0, w, h);
    S().photos.unshift({ id: 'p' + Date.now().toString(36), t: Date.now(), data: c.toDataURL('image/jpeg', 0.72) }); S().photos.length = Math.min(S().photos.length, 12);
    store.commit('photos'); audio.blip('shutter'); const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); updateThumb();
  };

  /* ---------- interaction ---------- */
  let target = null;
  const nearestInteractable = () => {
    if (player.driving) return null;
    let best = null, bd = 1e9;
    // multi-room homes: a prompt needs line of sight, so nothing is offered through a wall (a doorway passes). Items in the player's own room need no ray; the Studio has no walls to check.
    const sight = inInterior === 'apartment' && interior.rooms.length > 1, here = sight ? roomAtFloor(interior.layout, player.pos.x, player.pos.z)?.id : null;
    const consider = (it, label) => {
      const d = Math.hypot(it.x - player.pos.x, it.z - player.pos.z); if (d > it.radius) return;
      if (sight && it.room !== here && interior.colliders.rayBlocked(player.pos.x, 0.9, player.pos.z, it.x, 0.9, it.z, { only: 'wall' }) < 1) return;
      if (it.enabled && !it.enabled(ictx)) return;
      const score = d / it.radius; if (score < bd) { bd = score; best = { it, label }; }
    };
    if (inInterior) {
      for (const it of interior.interactables) consider(it, typeof it.label === 'function' ? it.label(ictx) : it.label);
      const pa = household.petAt, pt = PET.petOf(S()); if (pa && pt) consider({ id: 'pet', x: pa.x, z: pa.z, radius: 1.4, run: () => { const r = PET.playWithPet(store); if (r.ok) { player.gesture('use', 1.2); audio.chime('gain'); juice.floater('💛', headAt(), 'good'); toast(`${pt.name} loves you 🐾`, 'good'); } else if (pt.fed < 50 && PET.feedPet(store).ok) toast(`You fed ${pt.name} 🍖`, 'good'); else toast(r.error, 'info'); } }, pt.fed < 40 ? `Feed ${pt.name}` : `Play with ${pt.name}`);
      const pp = household.partnerAt, pid = livingPartner(); if (pp && pid) { const res = RES_BY_ID[pid]; consider({ id: 'partner', x: pp.x, z: pp.z, radius: 1.5, run: () => { player.gesture('wave', 1.2); SOC.chat(store, pid); S().needs.mood = Math.min(100, S().needs.mood + 3); store.commit('needs'); juice.floater('💛', headAt(), 'good'); toast(`${res.emoji} ${res.name.split(' ')[0]}: “${['Missed you today!', 'Dinner later?', 'You look great.', 'Love you. 💛', 'How was work?'][Math.floor(Math.random() * 5)]}”`, 'info'); } }, `Hug ${res.name.split(' ')[0]}`); }
    }
    else {
      for (const it of city.interactables) if (!(it.id === 'vpark_bench_2' && vig.has('reader'))) consider(it, it.label);   // the reader has that bench today
      const vg = vig.nearest(player.pos); if (vg) consider({ id: 'vig_' + vg.id, x: vg.x, z: vg.z, radius: 2.8, label: `Say hi to ${vg.who.toLowerCase()} (NPC)`, vignette: vg }, `Say hi to ${vg.who.toLowerCase()} (NPC)`);
      const gst = currentStep(S()); if (gst) consider({ id: 'gig', kind: 'gig', x: gst.spot.x, z: gst.spot.z, radius: GIG_REACH, label: gst.label, run: () => doGigStep() }, gst.label);
      for (const it of pumpkinInteractables()) consider(it, it.label);
      const hdi = homeDoorInteractable(); if (hdi) consider(hdi, hdi.label);
      for (const it of saleInteractables()) consider(it, it.label);
      const sti = stallInteractable(); if (sti) consider(sti, sti.label);
      const n = ped.nearest(player.pos, 2.4); if (n) { const d = Math.hypot(n.x - player.pos.x, n.z - player.pos.z) / 2.4; if (d < bd) best = { npc: n, label: 'Say hi' }; }
    }
    return best;
  };
  /** The leaving-the-game screen every sponsored link goes through (VISION 5.7): who it is, where it goes, and a clear way to stay. */
  const openAdvertise = (boardId) => { try { window.open(`./advertise.html${boardId ? `?board=${encodeURIComponent(boardId)}` : ''}#book`, '_blank', 'noopener'); } catch {} };
  const leaveFor = (a, boardId) => panels.menu(`Sponsored · ${a.business}`, `“${a.text}”. This opens ${a.host} in a new tab, outside Regina Life. Sponsors are real local businesses; they never see your game or your Prairie Dollars.`, [
    { label: `Visit ${a.host}`, primary: true, run: () => { try { window.open(a.url, '_blank', 'noopener,noreferrer'); } catch {} } },
    { label: 'Advertise your business', run: () => openAdvertise(boardId) }, { label: 'Stay in Regina' }]);
  const interact = () => {
    if (!target || creator || panels.open || mapOpen || camMode || fading) return;
    if (target.npc) { const n = target.npc; const msg = ped.greet(n, { px: player.pos.x, pz: player.pos.z, temp: weather.temp, night: env?.night > 0.6 }); player.gesture('wave', 1.4); toast(`🗣️ “${msg}”`, 'info'); S().needs.mood = Math.min(100, S().needs.mood + 1.5); return; }
    const it = target.it;
    if (it.kind === 'door') {
      if (it.id === 'door_lofts' && layoutOf(S()).id !== 'studio') { const hd = homeDoor(); setDestination({ id: 'home', name: hd.name, x: hd.x, z: hd.z }); toast(`You moved out! Home is ${hd.name.replace(' (Home)', '')} now. Follow the arrow.`, 'info'); return; }
      enterInterior(it.enter, it); return;
    }
    if (it.kind === 'billboard') {   // a real sponsor on screen right now: say who it is and offer their site through the leaving-the-game screen
      const b = city.billboards.find((x) => x.id === it.boardId), a = b?.slots[b.slot % Math.max(1, b.slots.length)];
      if (a?.sponsored) { leaveFor(a, it.boardId); return; }
      // a free board: book it for fun with Prairie Dollars, or put a real business on it (advertise.html, paid on the owner's checkout, outside the game)
      panels.menu(`📢 ${b?.name ?? 'Billboard'}`, 'Two ways to use this board: a pretend ad with your Prairie Dollars, or a real ad for a real Regina business (Canadian dollars, booked on our website).', [
        { label: '🏪 Put your real business here', primary: true, run: () => openAdvertise(it.boardId) },
        { label: '🎲 Book it for fun (Prairie Dollars)', run: () => { ctx.adsFocus = it.boardId; phone.open(); phone.openApp('ads'); } }, { label: 'Not now' }]);
      return;
    }
    if (it.mural) { phone.open(); phone.openApp('supporters'); return; }
    if (it.forSale) { audio.blip('tick'); phone.open(); phone.openApp('homes'); return; }
    if (it.vignette) { const v = it.vignette; player.face(v.x, v.z); player.gesture('wave', 1.4); toast(`${v.icon} ${v.who} (NPC): “${vig.greet(v.id, { temp: weather.temp ?? 10 })}”`, 'info'); S().needs.mood = Math.min(100, S().needs.mood + 1.5); return; }
    if (it.comingSoon) { const c = it.comingSoon; audio.blip('tick'); panels.menu(`${c.emoji} ${c.name}: coming soon`, `${c.blurb} This lot is under construction and opens in a future update of Regina Life.`, [{ label: 'Can\'t wait', primary: true }]); return; }
    if (it.activity) { ictx.ui.activity(it.activity, it.seat ? { seat: it.seat } : {}); return; }
    audio.blip('tick'); it.run(ictx);
  };
  /* ---------- Home view: tap a piece to walk over and use it; tap the floor to walk there (a drag still turns the dollhouse) ---------- */
  let autoWalk = null, tapDown = null;
  const tapRay = new THREE.Raycaster(), tapNdc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tapHit = new THREE.Vector3();
  const tapMark = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.34, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); tapMark.position.y = 0.03; tapMark.renderOrder = 3; scene.add(tapMark);
  canvas.addEventListener('pointerdown', (e) => { tapDown = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  canvas.addEventListener('pointerup', (e) => {
    const d = tapDown; tapDown = null;
    if (!d || !homeView || build.active || panels.open || catalogue.isOpen || phone.isOpen || fading || camMode || inInterior !== 'apartment' || !interior) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 450) return;
    const r = canvas.getBoundingClientRect(); tapNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    tapRay.setFromCamera(tapNdc, camera); if (!tapRay.ray.intersectPlane(floorPlane, tapHit)) return;
    let best = null, bd = 2.2;
    for (const it of interior.interactables) { const q = Math.hypot(it.x - tapHit.x, it.z - tapHit.z); if (q < bd && (!it.enabled || it.enabled(ictx))) { bd = q; best = it; } }
    const b = interior.bounds, gx = Math.min(b.x1 - 0.3, Math.max(b.x0 + 0.3, best ? best.x : tapHit.x)), gz = Math.min(b.z1 - 0.3, Math.max(b.z0 + 0.3, best ? best.z : tapHit.z));
    autoWalk = { x: gx, z: gz, it: best, t: 0, last: Infinity, stuck: 0 };
    tapMark.position.set(gx, 0.03, gz); tapMark.material.opacity = 0.95; tapMark.scale.setScalar(1.4); audio.chime('pop');
  });
  /** The input the player walks with this frame: the real one, or a steer towards the tapped spot (camera-relative, like a stick). */
  const walkInput = (dt) => {
    if (!autoWalk) return input;
    if (input.move.mag > 0.1 || !homeView || inInterior !== 'apartment' || build.active || panels.open) { autoWalk = null; return input; }
    const a = autoWalk, dx = a.x - player.pos.x, dz = a.z - player.pos.z, dist = Math.hypot(dx, dz);
    a.t += dt; if (dist < a.last - 0.02) { a.last = dist; a.stuck = 0; } else a.stuck += dt;
    if (dist < (a.it ? 0.45 : 0.25) || a.stuck > 1.1 || a.t > 14) {
      autoWalk = null;
      if (a.it && Math.hypot(a.it.x - player.pos.x, a.it.z - player.pos.z) <= a.it.radius) { target = { it: a.it, label: typeof a.it.label === 'function' ? a.it.label(ictx) : a.it.label }; interact(); }
      return input;
    }
    const cy = rig.yaw, fx = -Math.sin(cy), fz = -Math.cos(cy), rx = Math.cos(cy), rz = -Math.sin(cy), ux = dx / dist, uz = dz / dist, k = Math.min(1, dist / 0.7);
    return { move: { x: (ux * rx + uz * rz) * k, y: (ux * fx + uz * fz) * k, mag: k }, running: dist > 4 };
  };
  input.on('interact', interact);
  $('prompt').addEventListener('click', interact);
  $('t-interact').addEventListener('pointerdown', (e) => { e.preventDefault(); interact(); });
  $('t-run').addEventListener('pointerdown', (e) => { e.preventDefault(); input.runToggle = !input.runToggle; $('t-run').classList.toggle('on', input.runToggle); });
  const togglePhone = () => { if (creator || camMode || build.active) return; phone.toggle(); };
  input.on('phone', togglePhone); $('b-phone').onclick = togglePhone;
  input.on('map', () => goTab('map')); $('b-map').onclick = () => goTab('map');
  const openOutfit = () => { if (creator || camMode) return; if (!inInterior) { toast('Change outfits at home or in a clothing store.', 'info'); return; } panels.wardrobe(); };
  input.on('wardrobe', openOutfit); $('b-wardrobe').onclick = openOutfit;

  /* ---------- app shell: Home · Buy · Map · Phone ---------- */
  const shell = new Shell({ onTab: (t) => goTab(t), onWallet: () => openWallet(), onMood: () => {
    if (gameMode !== 'play') return; const s = S();
    panels.moodlets(moodlets(s, { temp: weather.temp, kind: weather.kind, night: env?.night ?? 0, home: inInterior === 'apartment', cozy: H.homeBonuses(s).mood ?? 0,
      paidToday: dayTally(s, Date.now()).top.filter((x) => /Payroll|Odd job/.test(x.memo)).reduce((a, x) => a + x.amount, 0), outfitWarm: dressedWarm(drawnLook()) }), moodOf(s.needs));
  } });
  /* ---------- First day in Regina: the checklist card a new player always sees (core/onboarding.js has the rules) ---------- */
  const firstDay = new FirstDay({ store, onGo: (st) => {
    if (st.stat) {   // a Today in Regina task
      if (st.stat === 'gigs') { phone.open(); phone.openApp('gigs'); }
      else if (st.stat === 'visits') goTab('map');
      else if (st.stat === 'eaten') { if (Object.keys(S().inventory).length && inInterior === 'apartment') panels.fridge(); else if (Object.keys(S().inventory).length) goTab('home'); else { setDestination(poiById.market); if (inInterior) exitInterior(); } }
      else if (st.stat === 'shifts') { const j = S().job.active, pl = j ? POIS.find((p) => p.enter === JOBS[j.id].place) : null; if (pl) { setDestination(pl); if (inInterior && inInterior !== pl.enter) exitInterior(); } }
      else goTab('home');
      return;
    }
    if (st.id === 'gift') openWallet();
    else if (st.id === 'job') { goTab('home').then(() => { phone.open(); phone.openApp('jobs'); }); }
    else if (st.id === 'eat') { if (Object.keys(S().inventory).length) { if (inInterior === 'apartment') panels.fridge(); else goTab('home'); } else { setDestination(poiById.market); if (inInterior) exitInterior(); toast('Prairie Corner Market is across Victoria Ave. Follow the arrow!', 'info'); } }
    else if (st.id === 'shift') { const j = S().job.active, pl = j ? POIS.find((p) => p.enter === JOBS[j.id].place) : null; if (pl) { setDestination(pl); if (inInterior && inInterior !== pl.enter) exitInterior(); } }
    else if (st.tab) goTab(st.tab);
  } });
  let lastHintTab = null, lastFdBottom = -1;
  /** Tick the card: pay and celebrate new steps, pulse the tab that leads to the next one. */
  const tickFirstDay = () => {
    const play = gameMode === 'play' && !creator;
    if (play) {
      const r = updateOnboarding(store);
      r.fresh.forEach((st, i) => setTimeout(() => { juice.floater(`✓ ${st.title}`, firstDay.el, 'good'); juice.pay(st.reward, firstDay.el); audio.chime('gain'); }, i * 450));
      if (r.finished) setTimeout(() => { juice.confetti(90); audio.chime('fanfare'); player.gesture('cheer', 1.8); toast('First day in Regina: done! Here is a little bonus. Regina is yours.', 'good'); setTimeout(() => { S().onboarding.seenDone = true; store.commit('onboarding'); firstDay.render(true, true); }, 7000); }, r.fresh.length * 450 + 200);
    }
    if (firstDay.graduated) {   // after the First day: Today in Regina, three small tasks a day (core/todo.js)
      if (play) { const snowDay = (env?.snow ?? 0) > 0.5, r = updateTodo(store, Date.now(), { snow: snowDay });
        r.fresh.forEach((k, i) => setTimeout(() => { juice.floater(`✓ ${k.title}`, firstDay.el, 'good'); juice.pay(TODO_PAY, firstDay.el); }, i * 450));
        if (r.finished) setTimeout(() => { juice.pay(TODO_BONUS, firstDay.el, 'all three!'); audio.chime('fanfare'); juice.confetti(40); }, r.fresh.length * 450 + 200);
        firstDay.renderTodo(todoStatus(store, Date.now(), { snow: snowDay }), true); } else firstDay.renderTodo({ day: '', tasks: [], count: 0 }, false);
    } else firstDay.render(false, play);
    const fdb = firstDay.el.hidden ? 0 : Math.round(firstDay.el.getBoundingClientRect().bottom); if (fdb !== lastFdBottom) { lastFdBottom = fdb; if (homeView && !build.active) homeInsets(); }
    const want = play ? firstDay.next?.tab ?? null : null;
    if (want !== lastHintTab) { document.querySelectorAll('#navbar button').forEach((b) => b.classList.toggle('hint-pulse', !!want && b.dataset.tab === want)); lastHintTab = want; }
  };
  const syncTab = () => { if (!panels.open && !catalogue.isOpen) buyOpen = false; shell.setTab(mapOverview || mapOpen ? 'map' : phone.isOpen ? 'phone' : (panels.open || catalogue.isOpen) && buyOpen ? 'buy' : homeView ? 'home' : null); };
  /** Home view: a live, tilted dollhouse of your apartment. You can still walk around and use things; Edit / Buy change the room. */
  // the dollhouse sits on a little lawn under a clear sky, so the home screen reads as a toy diorama rather than a dark room
  const homeStage = new THREE.Group(); homeStage.visible = false; scene.add(homeStage);
  {
    const disc = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#9ed48a', roughness: 1 })); disc.position.y = -0.07; disc.receiveShadow = true; homeStage.add(disc);
    const ring = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })); ring.position.y = -0.065; homeStage.add(ring);
    /** Rebuild (not scale) the grass disc and its white ring around a rect {x0, z0, x1, z1} (the home's bbox, or its yard): centred on it, radius hypot(half sides) + 1.5, never smaller than the Studio's 11.5. */
    homeStage.fit = (r) => {
      const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, rad = Math.max(11.5, Math.hypot((r.x1 - r.x0) / 2, (r.z1 - r.z0) / 2) + 1.5);
      disc.geometry.dispose(); disc.geometry = new THREE.CircleGeometry(rad, 56).rotateX(-Math.PI / 2);
      ring.geometry.dispose(); ring.geometry = new THREE.RingGeometry(rad, rad + 1.1, 56).rotateX(-Math.PI / 2);
      disc.position.set(cx, -0.07, cz); ring.position.set(cx, -0.065, cz);
    };
    /** The lawn and its ring dim into a blue-green night with the rest of the dollhouse. */
    homeStage.tint = (n) => { disc.material.color.set('#9ed48a').lerp(new THREE.Color('#3f6a5a'), n * 0.7); ring.material.opacity = 0.55 - n * 0.35; };
    homeStage.fit(lotOf(layoutOf(S())).bbox);
  }
  /** Keep the whole room between the top bar/chips and the tab bar. */
  const homeInsets = () => {
    const fd = firstDay.el, fdb = !catalogue.isOpen && fd && !fd.hidden ? fd.getBoundingClientRect().bottom + 10 : 0;   // the First day card sits over the top of the stage on phones
    rig.buildInset = Math.min(0.6, Math.max(92, catalogue.isOpen ? catalogue.height + 14 : 0) / innerHeight); homeTop = Math.min(0.4, Math.max(catalogue.isOpen ? 76 : 118, fdb) / innerHeight); applyTop();
  };
  addEventListener('resize', () => { if (homeView && !build.active) homeInsets(); });
  function setHomeView(on) {
    if (on === homeView) return; homeView = on; homeStage.visible = on; atmo.homeLift = on; if (inInterior) { lastEnvAt = 0; updateEnv(true); scene.background = on ? homeSky() : new THREE.Color('#181a20'); }
    if (on) {
      rig.mode = 'build'; rig.setBuildFocus(null); homeInsets(); rig.indoor = true; rig.yaw = 0; interior?.setOverhead(true); document.body.classList.add('home-view');
      orbitOn(true);
      shell.setChips([{ id: 'edit', icon: '✏️', label: 'Edit room' }, { id: 'paint', icon: '🎨', label: 'Paint & floors' }, { id: 'out', icon: '🚪', label: 'Go outside' }], (c) => { if (c === 'edit') build.start(); else if (c === 'paint') catalogue.open('design'); else exitInterior(); });
    } else {
      orbitOn(false);
      document.body.classList.remove('home-view'); interior?.setOverhead(false); rig.endBuild(); rig.mode = 'follow'; rig.targetDist = 3.2; rig.pitch = 0.46; rig.fov = 62; rig.snapBehind(player.yaw); rig.snap(player); camera.fov = 62; camera.updateProjectionMatrix(); shell.setChips([]);
    }
    syncTab();
  }
  /**
   * The Home view's living dollhouse: a 3/4 camera you can turn and zoom, with the walls nearest the camera cut away (every home, the Studio too). Editing
   * (build mode) goes back to the straight-down view, where placing a piece is precise; the session's Walls choice still wins when it is 'down'.
   */
  function orbitOn(on) {
    rig.orbit = on; if (!interior || interior.kind !== 'apartment') return;
    if (on) { interior.setCutSides?.(cutSidesFor(rig.orbitYaw)); interior.setWallMode?.(wallMode === 'down' ? 'down' : 'cut'); }
    else { interior.setCutSides?.(null); if (interior.rooms.length === 1) interior.setWallMode?.('up'); else if (wallMode) interior.setWallMode?.(wallMode); else interior.setWallMode?.('cut'); }
  }
  /** The sky behind the dollhouse follows the real Regina day: pale blue, a peach dusk, a dusk-blue night (never black). */
  const homeSky = () => { const n = env?.night ?? 0, d = env?.dusk ?? 0; return new THREE.Color('#cfe6f3').lerp(new THREE.Color('#f4c7a2'), Math.min(1, d) * 0.75 * (1 - n)).lerp(new THREE.Color('#223463'), n); };
  async function goHome() {
    if (creator || camMode || fading || build.active) return;
    phone.close(); panels.close(); if (mapOpen) closeMap(); if (mapOverview) closeMapOverview();
    if (inInterior === 'apartment') { setHomeView(!homeView); return; }
    if (inInterior) await exitInterior();
    await enterInterior('apartment', homeDoor()); setHomeView(true);
  }
  async function goTab(t) {
    if (creator || camMode || fading || gameMode !== 'play') return;
    if (t !== 'map' && mapOverview) closeMapOverview();
    if (t === 'phone') { if (build.active) return; if (mapOpen) closeMap(); panels.close(); phone.toggle(); syncTab(); return; }
    if (t === 'map') { if (mapOverview) { closeMapOverview(); return; } await openMapOverview(); return; }
    if (t === 'buy') { phone.close(); if (mapOpen) closeMap(); if (inInterior !== 'apartment' || !homeView) { await goHome(); if (!homeView) setHomeView(true); } openBuy(); return; }
    if (t === 'home') { await goHome(); syncTab(); }
  }
  let buyOpen = false;
  function openBuy() { buyOpen = true; catalogue.open(); syncTab(); }
  /** The green +: the daily gift card (seven stamps that never reset), with a coin burst on claim and confetti on the seventh stamp. */
  function openWallet() {
    panels.dailyCard(dailyStatus(S(), Date.now()), REWARD_CENTS, {
      fmt: fmtMoney,
      onClaim: (btn) => {
        const r = claimDaily(store); if (!r.ok) { toast(r.error, 'warn'); return r; }
        juice.pay(r.amount, btn); audio.chime('gain'); if (r.day === 7) { juice.confetti(80); audio.chime('fanfare'); player.gesture('cheer', 1.8); }
        toast(`Daily gift · stamp ${r.day} of 7 · +${fmtMoney(r.amount)}`, 'good'); return r;
      },
      onBank: () => { phone.open(); phone.openApp('bank'); },
    });
  }

  /* ---------- Map tab: a bright 3D overview with place cards (reuses the home-screen pin engine) ---------- */
  let mapOverview = false;
  const ovHub = new Hub({
    pinsEl: $('ov-pins'), cardEl: $('ov-card'), topEls: [$('topbar'), $('chiprow')], selExtra: 210, place: (id) => placeOf(id),
    extra: () => [{ id: 'you', emoji: '📍', name: 'You', x: player.pos.x, z: player.pos.z, blurb: 'You are here.' }],
    onSelect: (info, id) => renderPlaceCard(info, id), onZoom: (l) => { paintMapChips(); city.setOverviewLevel(l); },
  });
  /** A map place by id. The home slot ('lofts' on the close map) is wherever you live now (core/homeLots.js), with the home actions. */
  function placeOf(id) {
    if (id !== 'lofts') return poiById[id];
    const l = currentLot(S()), p = poiById.lofts;
    return l.id === 'studio' ? p : { ...p, name: l.name, emoji: l.emoji, x: l.x, z: l.z, area: l.area, blurb: `${l.title}. ${l.blurb}` };
  }
  const placeById = (id) => (id === 'downtown' ? { id, name: 'Downtown Regina', emoji: '🏙️', x: 0, z: 0, blurb: 'Scarth Street, Victoria Ave and your neighbourhood.', acts: ['🏠 Dewdney Lofts', '🛒 Market', '🏛️ City Hall'], area: 'Downtown', state: 'open' } : placeOf(id));
  let ovPick = null, ovMode = 'places';
  const boardPick = (b) => ({ id: 'bb_' + b.id, name: `Billboard · ${b.name}`, area: 'Billboard', emoji: '📢', x: b.x + Math.sin(b.yaw) * 10, z: b.z + Math.cos(b.yaw) * 10, state: 'open', board: b });
  function renderBoardCard(b) {
    const q = adQuote(b.id, S()), a = activeAd(S(), b.id, Date.now()), p = boardPick(b), d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z), fare = cabFare(d), mins = Math.max(1, Math.round(d / 3.1 / 60)); ovPick = p;
    $('ov-place').innerHTML = `<div class="pc-head"><span class="pc-ico">📢</span><div><h3>${esc(b.name)}</h3><small>${esc(q.tier.name)} · ${esc(q.tier.size.label)}</small></div><span class="pc-tag ${a ? 'open' : ''}">${a ? '● On air' : 'Free to book'}</span></div>
      <p class="pc-blurb">${a ? `Your ad “${esc(a.text)}” is rotating here.` : `Book this board for 7 days and your ad rotates with up to ${q.maxRotation - 1} in-game sponsor${q.maxRotation > 2 ? 's' : ''}. About ${q.reach.toLocaleString()} simulated views.`}</p>
      <div class="pc-acts"><span>${fmtMoney(q.price)} / 7 days</span><span>👁️ ${b.traffic.toLocaleString()} / day</span><span>${esc(q.tier.name)}</span></div>
      <div class="pc-go three"><button class="gobtn primary" data-go="book"><b>📢 ${a ? 'See ad' : 'Book it'}</b><small>${a ? 'Ads app' : fmtMoney(q.price)}</small></button><button class="gobtn" data-go="walk"><b>🚶 Walk</b><small>about ${mins} min</small></button><button class="gobtn" data-go="cab" ${fare > S().bank.balance ? 'disabled' : ''}><b>🚕 Cab</b><small>${fmtMoney(fare)}</small></button></div>`;
  }
  function renderPlaceCard(info, id) {
    if (info?.custom?.board) { $('ov-hint').hidden = true; renderBoardCard(info.custom.board); return; }
    if (info?.custom?.homeLot) { renderHomeCard(info.custom.homeLot); return; }
    ovPick = info && id && id !== 'you' ? placeById(id) : null; const el = $('ov-place'); $('ov-hint').hidden = !!info;
    if (!info) { el.innerHTML = ''; return; }
    if (!ovPick) { el.innerHTML = `<div class="pc-head"><span class="pc-ico">📍</span><div><h3>You are here</h3><small>${esc(inInterior ? 'Indoors' : 'Out and about in Regina')}</small></div></div>`; return; }
    const p = ovPick, d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z), fare = cabFare(d), mins = Math.max(1, Math.round(d / 3.1 / 60)), dist = d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m', here = d < 40;
    el.innerHTML = `<div class="pc-head"><span class="pc-ico">${p.emoji}</span><div><h3>${esc(p.name.replace(/ \(Home\)/, ''))}</h3><small>${esc(p.area ?? 'Regina')} · ${here ? 'you are here' : dist + ' away'}</small></div><span class="pc-tag ${p.state === 'open' ? 'open' : ''}">${p.state === 'open' ? '● Open now' : 'Visit & explore'}</span></div>
      <p class="pc-blurb">${esc(p.blurb)}</p>${hereNow(p.id)}<div class="pc-acts">${(p.acts ?? []).map((a) => { const id = actId(a); return id ? `<button class="pc-act" data-act="${id}">${esc(a)}</button>` : `<span class="${/\(soon\)/.test(a) ? 'soon' : ''}">${esc(a)}</span>`; }).join('')}</div>
      <div class="pc-go ${CAR.carOf(S()) ? 'three' : ''}"><button class="gobtn primary" data-go="walk" ${here ? 'disabled' : ''}><b>🚶 Walk</b><small>${here ? 'Already here' : `Free · about ${mins} min`}</small></button>${CAR.carOf(S()) ? `<button class="gobtn" data-go="drive" ${here || inInterior ? 'disabled' : ''}><b>${CAR.CARS[CAR.carOf(S()).model].icon} Drive</b><small>${inInterior ? 'Go outside first' : `Free · about ${Math.max(1, Math.round(d / 14 / 60))} min`}</small></button>` : ''}<button class="gobtn" data-go="cab" ${here || fare > S().bank.balance ? 'disabled' : ''}><b>🚕 Cab</b><small>${fmtMoney(fare)} · instant</small></button></div>`;
  }
  /** Place-card chips you can actually do (docs/AMAZING.md G6): an activity id, 'photo', or 'enter' (go inside). Null = a "soon" label. */
  const ACT_IDS = { 'Read on a bench': 'bench', 'People-watch': 'people', 'Hear the buskers': 'buskers', 'Window shop': 'window', 'Watch the geese': 'geese', 'Walk the shoreline': 'shore', 'Watch the sunset': 'sky', 'Walk the grounds': 'grounds', 'Take a photo': 'photo', 'Buy groceries': 'enter', 'Bakery & deli': 'enter', 'Work a shift': 'enter', 'Try on outfits': 'enter', 'Toques & accessories': 'enter', 'Vote': 'enter', 'Meet the mayor': 'enter', 'Hand out flyers': 'enter', 'Treadmill': 'enter', 'Weights': 'enter', 'Yoga': 'enter', 'Take a trip': 'trip', 'Game day': 'gameday' };
  /** Residents at this place right now (core/routines.js), always labelled NPC: tap to say hi (and meet them the first time). */
  function hereNow(placeId) {
    const c = clock(), here = residentsAt(placeId, { weekday: new Date(Date.UTC(c.year, c.month - 1, c.day)).getUTCDay(), hour: c.hour, kind: weather.kind });
    if (!here.length) return '';
    return `<div class="pc-here"><small>Here now</small>${here.map(({ res, doing }) => `<button class="pc-npc" data-npc="${res.id}"><span class="pc-av" style="background:${res.color}">${res.emoji}</span><span><b>${esc(res.name.split(' ')[0])}</b> <em>NPC</em><small>${esc(doing)}</small></span></button>`).join('')}</div>`;
  }
  function actId(label) { const k = String(label).replace(/^\P{L}+/u, '').trim(); return ACT_IDS[k] ?? null; }
  $('ov-card').addEventListener('click', (e) => {
    const nb = e.target.closest('[data-npc]');
    if (nb && ovPick) {   // say hi to a resident who is here now (walk over first if you are not)
      const p = ovPick, id = nb.dataset.npc, res = RES_BY_ID[id];
      if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) > 70) { closeMapOverview(); setDestination(p); toast(`${res.name.split(' ')[0]} is at ${p.name.replace(/ \(Home\)/, '')}. Follow the arrow!`, 'info'); return; }
      if (!S().friends?.[id]) { const r = SOC.addFriend(store, id); if (r.ok) { audio.chime('gain'); juice.floater(`👋 You met ${res.name.split(' ')[0]}!`, nb, 'good'); toast(`${res.name} (NPC) is now your friend. Say hi in Messages any time.`, 'good'); renderPlaceCard({}, p.id); } else toast(r.error, 'info'); }
      else { SOC.chat(store, id); audio.chime('pop'); toast(`${res.emoji} ${res.name.split(' ')[0]}: “${res.lines[Math.floor(Math.random() * res.lines.length)]}”`, 'info'); }
      return;
    }
    const ab = e.target.closest('[data-act]');
    if (ab && ovPick && !ovPick.board) {   // do it here if you are here; otherwise walk there first
      const p = ovPick, id = ab.dataset.act, near = Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 70;
      if (id === 'trip') { closeMapOverview(); phone.open(); phone.openApp('trips'); return; }
      if (!near) { closeMapOverview(); setDestination(p); toast(`Head to ${p.name.replace(/ \(Home\)/, '')} first. Follow the arrow!`, 'info'); return; }
      closeMapOverview();
      if (id === 'photo') { startCamera(); return; }
      if (id === 'gameday') { panels.gameday(); G.tally(S(), 'visits'); return; }
      if (id === 'enter') { if (p.enter) enterInterior(p.enter, { x: p.x, z: p.z, nx: 0, nz: p.z > 0 ? -1 : 1 }); return; }
      ictx.ui.activity(id); G.tally(S(), 'visits'); return;
    }
    const b = e.target.closest('[data-go]'); if (!b || !ovPick) return; const p = ovPick;
    if (b.dataset.go === 'book') { closeMapOverview(); ctx.adsFocus = p.board.id; phone.open(); phone.openApp('ads'); return; }
    if (b.dataset.go === 'homes') { closeMapOverview(); phone.open(); phone.openApp('homes'); return; }
    if (b.dataset.go === 'walk') { closeMapOverview(); setDestination(p); audio.blip('ok'); }
    else if (b.dataset.go === 'drive') { closeMapOverview(); setDestination(p); if (!player.driving) toggleDrive(); }
    else { closeMapOverview(); if (!ctx.quickCab(p)) openMapOverview(); }
  });
  function paintMapChips() {
    shell.setChips([{ id: 'zoom', icon: ovHub.level === 'close' ? '🗺️' : '🏙️', label: ovHub.level === 'close' ? 'All Regina' : 'Downtown', on: false }, { id: 'ads', icon: '📢', label: 'Billboards', on: ovMode === 'boards' }, { id: 'homes', icon: '🏡', label: 'Homes', on: ovMode === 'homes' }, { id: 'gov', icon: '🏛️', label: 'Gov' }, { id: 'neighbours', icon: '👥', label: 'Neighbours' }],
      (c) => {
        if (c === 'zoom') { if (ovMode !== 'places') showBoards(false); ovHub.setLevel(ovHub.level === 'close' ? 'far' : 'close'); }
        else if (c === 'ads') showBoards(ovMode !== 'boards');
        else if (c === 'homes') showHomes(ovMode !== 'homes');
        else { closeMapOverview(); phone.open(); phone.openApp(c === 'gov' ? 'townhall' : 'social'); }
      });
  }
  /** The Homes chip: every home in Regina as a pin (core/homeLots.js): yours, the ones you could move up to, the ones you left. */
  function showHomes(on) {
    ovMode = on ? 'homes' : 'places';
    if (on) ovHub.setPins(homeLots(S()).map((l) => ({ id: l.pin, emoji: l.status === 'sale' ? '🏷️' : l.emoji, name: l.status === 'sale' ? `${l.building} · for sale` : l.name, x: l.x, z: l.z, open: l.status === 'home', blurb: l.blurb, homeLot: l })), 'close');
    else ovHub.setPins(null, 'close');
    paintMapChips();
  }
  function renderHomeCard(l) {
    const d = Math.hypot(l.x - player.pos.x, l.z - player.pos.z), fare = cabFare(d), mins = Math.max(1, Math.round(d / 3.1 / 60)), here = d < 40;
    ovPick = { id: l.pin, name: l.name, x: l.x, z: l.z, homeLot: l }; $('ov-hint').hidden = true;
    const tag = l.status === 'home' ? '<span class="pc-tag open">● Your home</span>' : l.status === 'sale' ? `<span class="pc-tag sale">For sale · ${fmtMoney(l.price)}</span>` : '<span class="pc-tag">Your old place</span>';
    $('ov-place').innerHTML = `<div class="pc-head"><span class="pc-ico">${l.emoji}</span><div><h3>${esc(l.building)}${l.unit ? ` · ${esc(l.unit)}` : ''}</h3><small>${esc(l.area)} · ${here ? 'you are here' : (d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m') + ' away'}</small></div>${tag}</div>
      <p class="pc-blurb">${esc(l.blurb)}</p><div class="pc-acts"><span>🚪 ${l.rooms} room${l.rooms > 1 ? 's' : ''}</span><span>${l.status === 'sale' ? 'Moving keeps every piece you own' : l.status === 'home' ? 'Sleep, cook, redecorate' : 'You moved up from here'}</span></div>
      <div class="pc-go three">${l.status === 'sale' ? `<button class="gobtn primary" data-go="homes"><b>🏡 See it</b><small>Homes app</small></button>` : ''}<button class="gobtn ${l.status === 'sale' ? '' : 'primary'}" data-go="walk" ${here ? 'disabled' : ''}><b>🚶 Walk</b><small>${here ? 'Already here' : `about ${mins} min`}</small></button><button class="gobtn" data-go="cab" ${here || fare > S().bank.balance ? 'disabled' : ''}><b>🚕 Cab</b><small>${fmtMoney(fare)}</small></button></div>`;
  }
  /** The Billboards chip: every board in Regina as a pin (green dot = free to book). */
  function showBoards(on) {
    ovMode = on ? 'boards' : 'places';
    if (on) ovHub.setPins(city.billboards.map((b) => ({ id: 'bb:' + b.id, emoji: '📢', name: b.name, x: b.x, z: b.z, open: !activeAd(S(), b.id, Date.now()), blurb: '', board: b })), 'far');
    else { ovHub.setPins(null, 'close'); }
    paintMapChips();
  }
  async function openMapOverview() {
    if (mapOverview || creator || camMode || fading) return;
    if (homeView) setHomeView(false); if (build.active) build.stop(); phone.close(); panels.close(); if (mapOpen) closeMap();
    if (inInterior) await exitInterior();
    mapOverview = true; ovMode = 'places'; ovHub.custom = null; document.body.classList.add('map-ov'); $('ovmap').hidden = false; enterHubMode(true); ovHub.level = 'close'; ovHub.selected = null; ovHub.show(); renderPlaceCard(null); paintMapChips(); syncTab();
  }
  function closeMapOverview() {
    if (!mapOverview) return; mapOverview = false; document.body.classList.remove('map-ov'); ovHub.hide(); ovHub.selected = null; $('ovmap').hidden = true; enterHubMode(false); rig.snap(player); shell.setChips([]); streetChips(); syncTab();
  }
  input.on('view', () => (camMode ? stopCamera() : startCamera()));
  input.on('drive', () => { if (panels.open || phone.isOpen || mapOverview) return; toggleDrive(); });
  input.on('escape', () => { if (panels.open) panels.close(); else if (mapOverview) closeMapOverview(); else if (mapOpen) closeMap(); else if (camMode) stopCamera(); else if (phone.isOpen) phone.close(); });

  /* ---------- new game / title ---------- */
  let pendingStart = null, hub;
  const placeAt = (poi) => {
    if (!poi || poi.id === 'downtown') { player.teleport(city.spawn.x, city.spawn.z, city.spawn.heading); return; }
    const open = poi.state === 'open';
    player.teleport(poi.x, poi.z + (open ? 0 : 8), open ? 0 : Math.PI); city.colliders.resolve(player.pos, 0.5); player.syncRoot();
  };
  const enterHubMode = (on) => {
    camera.near = on ? 50 : 0.25; camera.far = on ? 60000 : 4200; camera.updateProjectionMatrix();
    atmo.fogOverride = on ? { near: 60000, far: 90000 } : null; atmo.hubLift = on;
    player.char.root.visible = !on; ped.setVisible(!on); ped.limit = on ? 0 : QUALITY[qLevel].npc;
    city.setOverview(on); if (on) city.setViewDistance(42000); else { applySettings(); }
    lastEnvAt = 0; updateEnv(true);
  };
  const startPlay = () => {
    hub?.hide(); gameMode = 'play'; creator = false; S().flags ||= {}; if (!Number.isFinite(S().flags.firstPlayAt)) S().flags.firstPlayAt = Date.now(); camera.clearViewOffset(); rig.mode = 'follow'; rig.targetDist = 6;
    $('title').classList.remove('on'); $('hud').classList.remove('hidden'); shell.show(true); S().started = true; store.commit('started');
    input.enabled = true; rig.snapBehind(player.yaw); rig.snap(player); rebuildPlayer(false);
    setTimeout(() => ($('hud-hint').style.opacity = '0'), 14000); streetChips();
  };
  /* ---------- the creator's studio: a bright photo set (curved backdrop, a turntable, soft lights), the same at any hour ---------- */
  const creatorSet = new THREE.Group(); creatorSet.visible = false; scene.add(creatorSet);
  {
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#9fd3f0'); gr.addColorStop(0.5, '#fdf3e1'); gr.addColorStop(1, '#f4d7b2'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 9, 48, 1, true), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })); wall.position.y = 4.4;
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f1e4cf', roughness: 0.9 })); floor.position.y = -0.09; floor.receiveShadow = true;
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.1, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 })); plat.position.y = -0.04; plat.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.03, 8, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2fbf7a', emissive: '#2fbf7a', emissiveIntensity: 0.6 })); rim.position.y = 0.01;
    creatorSet.add(wall, floor, plat, rim);
    // two softboxes on stands and a pot of wheat, so the set reads as a little photo studio from every side of the turntable
    const dark = new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.5 }), soft = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff6e0', emissiveIntensity: 1.1 });
    for (const [x, z, a] of [[2.6, 1.6, -2.1], [-2.6, 1.4, 2.1]]) {
      const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = a; creatorSet.add(st);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), dark); pole.position.y = 1.05; const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.25), dark); box.position.set(0, 2.15, 0);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.62), soft); face.position.set(0, 2.15, 0.13); const legs = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.3, 3, 1, true), dark); legs.position.y = 0.15; st.add(pole, box, face, legs);
    }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 18), new THREE.MeshStandardMaterial({ color: '#c8714d', roughness: 0.7 })); pot.position.set(-2.2, 0.14, -2.4); creatorSet.add(pot);
    const wheat = new THREE.MeshStandardMaterial({ color: '#e0b23a', roughness: 0.8 });
    for (let k = 0; k < 14; k++) { const a = k * 2.4, s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 5), wheat); s.position.set(-2.2 + Math.cos(a) * 0.12, 0.85, -2.4 + Math.sin(a) * 0.12); s.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25); const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 3, 6), wheat); ear.position.y = 0.6; s.add(ear); creatorSet.add(s); }
    const hemi = new THREE.HemisphereLight('#ffffff', '#f3dcc0', 1.5), key = new THREE.DirectionalLight('#fff4e5', 1.4); key.position.set(3, 6, 4); key.target = plat; creatorSet.add(hemi, key);
  }
  /** Show the studio round the player (the city and the sky step out), or put the world back. */
  const showCreatorSet = (on) => {
    creatorSet.visible = on; if (on) creatorSet.position.set(player.pos.x, 0, player.pos.z);
    city.group.visible = !on; ped.setVisible(!on); setIndoor(on);
    if (on) scene.background = new THREE.Color('#fdf3e1');
  };
  const newLife = () => {
    hub.hide(); enterHubMode(false); if (player.driving) toggleDrive(true);
    store.reset(); dropStaleApartments(); wallMode = null; POL.ensurePolitics(store); phone.applyWallpaper(); rebuildPlayer(); player.teleport(city.spawn.x, city.spawn.z, city.spawn.heading); showCreatorSet(true);
    creator = true; gameMode = 'creator'; $('title').classList.remove('on'); rig.mode = 'creator'; rig.yaw = player.yaw + 0.5; rig.snap(player);
    const off = () => camera.setViewOffset(innerWidth, innerHeight, innerWidth * (innerWidth > 760 ? 0.17 : 0), innerWidth > 760 ? 0 : innerHeight * 0.18, innerWidth, innerHeight);
    off();
    panels.characterPanel({ creator: true, onDone: () => {
      // the family you were born into is drawn now, like real life (core/background.js), and revealed before you step out
      const tier = nextBackground ?? rollBackground(), skillsFrom = interestHeadStart(S().profile); nextBackground = null;
      panels.backgroundReveal(tier, () => { applyBackground(store, tier, { skillsFrom }); beginLife(tier); });
    } });
  };
  let nextBackground = null;   // tests fix the next draw (__regina.setNextBackground) so a run is repeatable
  /** After the creator and the family reveal: the welcome messages fit who you are, then your first day starts at home. */
  const beginLife = (tier) => {
    showCreatorSet(false); const f = S().flags ||= {}; f.welcomed = true;
    const first = sanitizeProfile(S().profile).interests[0], idea = first ? ` You're into ${INTERESTS[first].name.toLowerCase()}, so: ${INTERESTS[first].tip}` : ' Grab groceries at the Market across Victoria Ave.';
    G.receiveMessage(store, 'dani', `Welcome to Regina, ${S().player.name}! 🌾${idea} And check the Jobs app on your phone (press P).`, 20000);
    G.receiveMessage(store, 'mom', ({ tight: 'So proud of you for going. Money is tight here, but call me any time and we will figure it out. ❤️', getting: 'Settled in? I packed some groceries in your bag. Remember to eat and stay warm. Love you!', comfortable: 'We put a little in your account for the move. Stay warm out there! Love you.', welloff: 'Your allowance is set up for the first two weeks. Make good choices! 😊', rich: 'Your father and I are so proud. The condo is all yours. Do try to eat real food, sweetheart.' })[tier] ?? 'Settled in? Remember to eat and stay warm. Love you!', 55000);
    startPlay(); toast(`Welcome to Regina, ${S().player.name}!`, 'good');
    if (pendingStart) { placeAt(pendingStart); rig.snapBehind(player.yaw); rig.snap(player); pendingStart = null; }
    else goHome().then(() => player.gesture('wave', 1.6));   // a new life starts in your own bright little home, not on a street corner (playtests)
  };
  const hasLife = () => store.hasSave() && S().started;
  $('btn-new').onclick = () => {
    pendingStart = hubChoice;
    if (hasLife()) panels.menu('Start a new life?', 'This will erase your current progress on this device.', [{ label: 'Keep my save' }, { label: 'Erase & start over', danger: true, run: newLife }]);
    else newLife();
  };
  $('btn-continue').onclick = async () => {
    audio.blip('ok');
    if (!hasLife()) { pendingStart = hubChoice; newLife(); return; }
    fading = true; await fadeTo(true, 320); enterHubMode(false);
    if (hubChoice) placeAt(hubChoice); else player.teleport(S().pos?.x ?? city.spawn.x, S().pos?.z ?? city.spawn.z, S().pos?.yaw ?? city.spawn.heading);
    startPlay(); toast(`Welcome back, ${S().player.name}.`, 'good');
    if (hubChoice) { await fadeTo(false, 320); fading = false; return; }
    fading = false; await goHome(); player.gesture('wave', 1.6);   // Continue comes home too, straight from the black (a spot picked on the title map still starts you there)
  };
  let hubChoice = null;
  hub = new Hub({
    pinsEl: $('hub-pins'), cardEl: $('hub-card'), place: (id) => placeOf(id),
    onSelect: (info, id) => {
      hubChoice = info ? (id === 'downtown' ? { id: 'downtown' } : placeOf(id)) : null;
      $('hc-place').innerHTML = info ? `<span class="tagline ${info.open ? '' : 'soon'}">${info.open ? '● Open now' : 'Visit & explore'}</span><h3>${info.emoji} ${esc(info.name)}</h3><p>${esc(info.blurb)}</p>` : '';
      $('btn-continue').style.display = hasLife() || info ? ''  : 'none';
      $('btn-continue').textContent = info ? (hasLife() ? 'Play here' : 'Start here') : 'Continue';
      $('hc-welcome').style.display = info ? 'none' : '';
    },
    onZoom: (l) => { $('hub-zoom').textContent = l === 'close' ? '🗺️ All Regina' : '🏙️ Downtown'; city.setOverviewLevel(l); },
  });
  $('hub-zoom').onclick = () => hub.setLevel(hub.level === 'close' ? 'far' : 'close');
  const hubRefresh = () => {
    const c = clock(); $('hub-wx').textContent = `${weather.icon} ${weather.temp}° in Regina${weather.live ? '' : ' (simulated)'} · ${c.label} ${c.ampm}`;
    $('hc-welcome').textContent = hasLife() ? `Welcome back, ${S().player.name}! Your home is waiting, or tap a pin to start somewhere else.` : 'A little studio downtown is yours. Tap Play, or tap a pin to start somewhere else.';
    // one green button: Play for a first visit (New life), Continue for a saved life (New life becomes the quiet second button)
    const life = hasLife(); $('btn-new').classList.toggle('go', !life); $('btn-new').classList.toggle('alt', life); $('btn-new').textContent = life ? 'New life' : '▶ Play';
  };
  let tickI = 0;
  const hubTicker = () => { const n = ctx.news(); const it = n[tickI++ % n.length]; const el = $('hub-ticker'); el.textContent = `${it.icon} ${it.title}`; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };
  setInterval(() => { if (gameMode === 'title') { hubTicker(); hubRefresh(); } }, 5000);

  /* ---------- HUD ---------- */
  const hudMoney = $('hud-money'), hudNeeds = $('hud-needs'), hudClock = $('hud-clock'), hudPlace = $('hud-place'), hudDest = $('hud-dest'), hudJob = $('hud-job'), promptEl = $('prompt');
  // every need says what it is and how full it is (playtest: five unlabeled emoji bars, and the player could not tell what an activity changed)
  hudNeeds.innerHTML = [['⚡', 'Energy'], ['🍽️', 'Hunger'], ['🚿', 'Hygiene'], ['🎉', 'Fun'], ['🙂', 'Mood']].map(([i, n]) => `<div title="${n}"><span>${i}</span><b class="nl">${n}</b><div class="bar"><i></i></div><small class="nv">0</small></div>`).join('');
  let hudT = 1, lastPrompt = '';
  const updateHud = (dt) => {
    hudT += dt; if (hudT < 0.2) return; hudT = 0; const s = S();
    hudMoney.textContent = fmtMoney(s.bank.balance);
    shell.setMoney(s.bank.balance); shell.setMood(moodOf(s.needs)); shell.setReward(dailyStatus(s, Date.now()).ready); syncTab();
    const vals = [s.needs.energy, s.needs.hunger, s.needs.hygiene ?? 0, s.needs.fun ?? 0, s.needs.mood];
    hudNeeds.querySelectorAll('.bar').forEach((b, i) => { b.firstChild.style.width = vals[i] + '%'; b.classList.toggle('low', vals[i] < 20); b.nextElementSibling.textContent = Math.round(vals[i]); });
    const c = clock(); hudClock.innerHTML = `${c.label} ${c.ampm} <small>${weather.icon} ${weather.temp}°${weather.live ? '' : ' · sim'}</small>`;
    shell.setClock(`<span aria-hidden="true">${(env?.night ?? 0) > 0.5 ? '🌙' : '☀️'}</span> ${c.date.toLocaleDateString('en-CA', { weekday: 'short', day: 'numeric', timeZone: 'America/Regina' })} · ${c.label} ${c.ampm} <small class="tb-weather">${weather.icon} ${weather.temp}°${weather.live ? '' : ' sim'}</small>`);
    // place
    let place = inInterior ? { market: 'Prairie Corner Market', threads: 'Prairie Threads', apartment: layoutOf(s).title.split(' · ')[0], gym: 'Prairie Fitness', cityhall: 'Regina City Hall' }[inInterior] : 'Regina';
    if (!inInterior) { let bd = 1e9; for (const d of DISTRICTS) { const k = Math.hypot(player.pos.x - d.x, player.pos.z - d.z) - d.r; if (k < bd && k < 0) { bd = k; place = d.name; } } }
    hudPlace.textContent = place;
    // destination
    const gst = !s.destination && !inInterior ? currentStep(s) : null, dst = s.destination ?? (gst ? { x: gst.spot.x, z: gst.spot.z, name: `🧰 ${gst.label}`, gig: true } : null);
    if (dst && !inInterior) {
      const dx = dst.x - player.pos.x, dz = dst.z - player.pos.z, d = Math.hypot(dx, dz);
      if (d < 14 && !dst.gig) { toast(`You've arrived: ${dst.name}`, 'good'); audio.chime('gain'); G.tally(s, 'visits'); s.destination = null; store.commit('destination'); hudDest.hidden = true; }
      else { const ang = Math.atan2(dx, dz) - (rig.yaw + Math.PI); hudDest.hidden = false; hudDest.innerHTML = `<span class="arrow" style="transform:rotate(${(-ang * 180) / Math.PI + 180}deg)">➤</span> <b>${esc(dst.name)}</b> ${d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m'}`; }
    } else hudDest.hidden = true;
    // job objective
    const sh = s.job.shift;
    if (sh) {
      let txt = `Shift ${sh.tasksDone}/${sh.tasksTotal}`;
      if (inInterior && interior?.task) { const t = interior.task; txt += sh.tasksDone >= sh.tasksTotal ? ' · Clock out at the counter' : t.carrying ? ` · Deliver to ${interior.stations[t.target]?.name}` : ' · Pick up stock'; }
      hudJob.hidden = false; hudJob.textContent = '💼 ' + txt;
    } else {
      const ph = !inInterior && pumpkins.visible ? huntToday(s, Date.now()) : null, left = ph && !ph.done ? Math.ceil(PUMPKIN.secs - (Date.now() - ph.startedAt) / 1000) : -1;
      hudJob.hidden = left < 0; if (left >= 0) hudJob.textContent = `🎃 Pumpkin Walk ${ph.found.length}/${PUMPKIN.count} · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    }
    const un = G.unreadTotal(s); const bd = $('b-phone').querySelector('.badge'); bd.hidden = !un; bd.textContent = un;
    shell.setBadge('phone', un);
  };
  const setPrompt = (label) => {
    if (label === lastPrompt) return; lastPrompt = label;
    if (!label) { promptEl.hidden = true; return; }
    promptEl.hidden = false; promptEl.querySelector('span').textContent = label; promptEl.querySelector('kbd').textContent = isTouch ? '👆' : 'E';
  };

  /* ---------- store events ---------- */
  store.subscribe((topic) => {
    if (topic === 'look') rebuildPlayer();
    if (topic === 'phone' || topic === 'reset') { const on = S().phone.flashlight; flash.intensity = on ? 90 : 0; }
    if (topic === 'bank' || topic === 'inventory') renderMapCard();
    if (topic === 'ads' || topic === 'politics') ctx.refreshBillboards();
    if (topic === 'home' && interior?.kind === 'apartment' && interior.layout.id === layoutOf(S()).id) interior.setHome(S().home);   // upgradeHome commits before the new interior is attached
    if (topic === 'home' || topic === 'reset') syncHomeLots();
  });
  syncHomeLots();

  /* ---------- resize ---------- */
  addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    if (creator) camera.setViewOffset(innerWidth, innerHeight, innerWidth > 760 ? innerWidth * 0.17 : 0, innerWidth > 760 ? 0 : innerHeight * 0.18, innerWidth, innerHeight);
  });
  addEventListener('pagehide', () => { savePos(); store.save(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { savePos(); store.save(); } });
  const bundleHint = () => {   // once a Regina day when it is cold out: you bundled up, or what you are missing and where to get it (never a nag, never a sale)
    const s = S(), f = (s.flags ||= {}); if (gameMode !== 'play' || inInterior || s.settings.bundle === false || !bundleWeather(weather.temp) || f.bundleHint === dayKeyNow()) return;
    const gaps = bundleGaps(s.player.look, s.wardrobe); f.bundleHint = dayKeyNow();
    toast(gaps.length ? `🥶 ${weather.temp}° out here. ${gaps.join(' and ').replace(/^./, (c) => c.toUpperCase())} from Prairie Threads would help.` : `🧣 ${weather.temp}° out here, so you bundled up.`, 'info');
  };
  const savePos = () => { if (!inInterior && gameMode === 'play') S().pos = { x: player.pos.x, z: player.pos.z, yaw: player.yaw }; };

  /* ---------- go ---------- */
  await progress(88, 'Painting the sky…');
  applySettings(); updateEnv(true); setQuality(qLevel);
  const spawn = S().pos ?? city.spawn; player.teleport(spawn.x, spawn.z, spawn.yaw ?? spawn.heading ?? 0); player.grid = city.colliders;
  rig.snapBehind(player.yaw); rig.snap(player);
  await progress(94, 'Compiling shaders…');
  try { renderer.compile(scene, camera); } catch {}
  refreshWeather(); setInterval(refreshWeather, 20 * 60 * 1000);
  await progress(100, 'Ready');
  await new Promise((r) => setTimeout(r, 300));
  $('loading').classList.remove('on');
  gameMode = 'title'; $('title').classList.add('on'); city.refreshBillboards(S().ads, Date.now()); city.paintMural(muralNames());
  $('btn-continue').style.display = hasLife() ? '' : 'none'; hub.show(); enterHubMode(true); hubTicker(); hubRefresh();
  $('title-note').textContent = hasLife() ? `Saved life: ${S().player.name} · ${fmtMoney(S().bank.balance)}` : 'Your progress saves automatically on this device.';
  phone.applyWallpaper(); phone.setView(S().phone.unlocked ? 'home' : 'lock'); phone.refreshHome(); phone.renderStatus();

  /* ---------- random life events (Prairie scenarios with choices) ---------- */
  const showEvent = (ev) => {
    audio.blip('notify');
    panels.event(ev, { can: (i) => choiceAvailable(store, ev, i), pick: (i) => { const r = resolveEvent(store, ev.id, i); if (r.ok) audio.blip(r.summary?.startsWith('−') ? 'tick' : 'ok'); return r; } });
  };
  const maybeEvent = () => {
    if (panels.open || catalogue.isOpen || phone.isOpen || mapOpen || mapOverview || camMode || creator || fading || build.active || gameMode !== 'play' || S().flags?.disableEvents) return; // flag is a dev/test switch
    const sh = S().job.shift; let where = null, p = 0.03;
    if (inInterior === 'apartment') where = 'home'; else if (!inInterior) where = 'street';
    if (sh && inInterior && JOBS[sh.id].place === inInterior) { where = 'shift:' + sh.id; p = 0.09; }
    if (!where || Math.random() > p) return;
    const ev = rollEvent(store, { where, temp: weather.temp, night: env?.night ?? 0, season: env?.season ?? 'summer' });
    if (ev) showEvent(ev);
  };
  setInterval(() => { if (expireAds(store)) ctx.refreshBillboards(); POL.tallyIfDue(store); }, 60000);
  POL.ensurePolitics(store); POL.tallyIfDue(store);
  const speedBtn = $('b-speed'); const paintSpeed = () => { const f = S().settings.timeMode === 'fast'; speedBtn.textContent = f ? '⏩' : '▶'; speedBtn.title = f ? 'Time: fast (1 min = 1 hour)' : 'Time: live Regina clock'; };
  speedBtn.onclick = () => { S().settings.timeMode = S().settings.timeMode === 'fast' ? 'live' : 'fast'; timeBase = Date.now(); lastEnvAt = 0; store.commit('settings'); paintSpeed(); toast(S().settings.timeMode === 'fast' ? '⏩ Fast time: 1 minute = 1 hour, needs change faster' : '▶ Live Regina time', 'info'); };
  paintSpeed();

  /* ---------- scripted life events ---------- */
  setInterval(() => {
    if (gameMode !== 'play') return;
    G.tickNeeds(store, S().settings.timeMode === 'fast' ? 4 : 1, { home: inInterior === 'apartment' }); G.tickJobs(store);
    { const home = inInterior === 'apartment', dt = S().settings.timeMode === 'fast' ? 4 : 1, pm = PET.tickPet(store, dt, { home }); SOC.tickLove(store, dt, { home }); if (home) syncHousehold();
      const pf = (S().flags ||= {}); if ((pm === 'Hungry' || pm === 'Lonely') && Date.now() - (pf.petNag || 0) > 300000) { pf.petNag = Date.now(); G.notify(store, { app: 'pets', title: `${PET.PET_KINDS[S().pet.kind].icon} ${S().pet.name} is ${pm.toLowerCase()}`, body: pm === 'Hungry' ? 'Feed them in the Pets app.' : 'Go home and play together.' }); } }
    maybeEvent();
    SOC.decaySocial(store, 1); if (Math.random() < 0.015) SOC.maybePing(store); if (radio.playing) S().needs.fun = Math.min(100, (S().needs.fun ?? 50) + 0.04);
    const s = S(), f = (s.flags ||= {});
    if (s.job.application?.status === 'offered' && !f.offerCall) { f.offerCall = true; phone.incomingCall(JOBS[s.job.application.id].contact, 'Good news — we would like to offer you the job! Open the Jobs app to accept.'); }
    if (!s.job.active && !s.job.application && !f.daniCall && s.created && Date.now() - s.created > 150000) { f.daniCall = true; phone.incomingCall('dani'); }
    if (s.needs.hunger < 12 && !f.hungerHint) { f.hungerHint = true; toast("You're hungry — buy food at Prairie Corner Market.", 'warn'); }
    if (s.needs.energy < 12 && !f.tiredHint) { f.tiredHint = true; toast("You're exhausted — sleep in your apartment or grab a coffee.", 'warn'); }
    if (s.needs.hunger > 30) f.hungerHint = false; if (s.needs.energy > 30) f.tiredHint = false;
    if (!inInterior) { savePos(); rebuildPlayer(false); if ((Date.now() / 1000 | 0) % 20 === 0) bundleHint(); }
    if ((Date.now() | 0) % 5 === 0) store.commit('needs');
    for (const d of tickErrands(store)) { toast(`${d.order.icon} ${d.text}`, 'good'); audio.chime('gain'); }   // food, groceries and services ordered in the Errands app
    phone.tick(); tickFirstDay(); if ((Date.now() / 1000 | 0) % 30 === 0) tellFestival();
    stall.visible = !inInterior && marketOpen(marketWhen());   // the Farmers' Market stall: Wednesdays and Saturdays, 9 to 1
    if ((Date.now() / 1000 | 0) % 10 === 0) { const rent = collectRent(store); if (rent) { juice.pay(rent, null, 'rent'); toast(`Rent from Robin, your lodger: +${fmtMoney(rent)}`, 'good'); } }
    if ((Date.now() / 1000 | 0) % 10 === 5) {   // the family allowance (well-off and rich starts), and a dream that just came true
      const al = collectAllowance(store); if (al) { juice.pay(al, null, 'from home'); toast(`💌 Allowance from home: +${fmtMoney(al)}`, 'good'); }
      const dr = claimDream(store); if (dr) { const d = dreamStatus(S()); juice.confetti(120); audio.chime('fanfare'); player.gesture('cheer', 2); toast(`${d.icon} Dream come true: ${d.name}! +${fmtMoney(dr)}`, 'good'); }
    }
  }, 1000);
  setInterval(() => { if (gameMode === 'play') { phone.tick(); } }, 30000);
  setInterval(() => {   // the soundscape follows where you are, the hour, the season and the real wind
    const c = clock(); amb.update({ outdoors: !inInterior, night: env?.night ?? 0, season: env?.season ?? seasonOf(c.month), hour: c.hour, kind: weather.kind, wind: weather.wind, temp: weather.temp ?? 10,
      downtown: Math.abs(player.pos.x) < 700 && Math.abs(player.pos.z) < 800, volume: gameMode === 'play' || gameMode === 'title' ? S().phone.volume : 0 });
  }, 1000);

  /* ---------- main loop ---------- */
  const clockT = new THREE.Timer(); let fpsAcc = 0, fpsN = 0, lowT = 0, highT = 0, titleT = 0;   // THREE.Clock is deprecated in r186
  const tmp = new THREE.Vector3();
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 90, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beacon.visible = false; scene.add(beacon);

  const loop = () => {
    requestAnimationFrame(loop);
    clockT.update(); const dt = Math.min(0.05, clockT.getDelta());
    // adaptive quality
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 2) {
      const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0;
      if (S().settings.quality === 'auto' && gameMode === 'play') {
        if (fps < 36) { lowT++; highT = 0; if (lowT >= 2 && qLevel > 0) { setQuality(qLevel - 1); lowT = 0; } }
        else if (fps > 57) { highT++; lowT = 0; if (highT >= 6 && qLevel < (isTouch ? 1 : 3)) { setQuality(qLevel + 1); highT = 0; } } else { lowT = 0; highT = 0; }
      }
    }
    input.enabled = gameMode === 'play' && !panels.open && !catalogue.isOpen && !mapOpen && !mapOverview && !fading && !creator && !build.active;
    const slow = S().needs.hunger < 8 || S().needs.energy < 8 ? 0.75 : 1;
    updateEnv();

    if (mapOverview) ovHub.update(dt, camera, innerWidth, innerHeight);
    else if (gameMode === 'title' || gameMode === 'loading') {
      titleT += dt; hub.update(dt, camera, innerWidth, innerHeight);
    } else {
      player.update(dt, walkInput(dt), rig.yaw, player.grid ?? city.colliders, slow);
      if (tapMark.material.opacity > 0) { tapMark.material.opacity = Math.max(0, tapMark.material.opacity - dt * 1.1); tapMark.scale.setScalar(Math.max(1, tapMark.scale.x - dt * 1.5)); }
      if (!inInterior) { ped.update(dt, player.pos); vig.update(dt, player.pos); }
      const speedNorm = Math.min(1, player.speed / 7.2);
      rig.update(dt, input, player, { speedNorm, sensitivity: isTouch ? 0.9 : 1 });
      if (inInterior === 'apartment' && interior.rooms.length > 1) {   // walking through a multi-room home: draw only the rooms near the player, and cut a partition that stands between the head and the camera
        interior.setViewer(player.pos.x, player.pos.z);
        if (rig.mode !== 'build') interior.setCameraCut(player.pos, camera.position);
      }
      if (rig.orbit && inInterior === 'apartment') interior.setCutSides?.(cutSidesFor(rig.orbitYaw));   // turning the dollhouse lowers the side wall you now look over
      if (creator && rig.mode !== 'creator') rig.mode = 'creator';
    }
    // studio key light for the character creator / selfie so faces are always readable, even at night
    const lit = creator || rig.mode === 'selfie';
    studio.intensity += ((lit ? 2.1 : 0) - studio.intensity) * Math.min(1, dt * 6);
    if (studio.intensity > 0.02) { studio.position.set(camera.position.x + Math.cos(rig.yaw) * 2.5, camera.position.y + 2, camera.position.z - Math.sin(rig.yaw) * 2.5); studio.target.position.set(player.pos.x, 1.4, player.pos.z); }
    // flashlight follows player facing
    if (flash.intensity > 0) { flash.position.set(player.pos.x, 1.4, player.pos.z); flash.target.position.set(player.pos.x + Math.sin(player.yaw) * 10, 0.5, player.pos.z + Math.cos(player.yaw) * 10); }
    if (inInterior) interior.update(dt, env, ictx);
    if (inInterior === 'apartment') household.update(dt, player, { happy: PET.petMood(PET.petOf(S())) !== 'Hungry', grid: player.grid, bounds: player.bounds });
    else city.update(dt, camera.position);
    atmo.update(dt, camera, player.pos);
    // destination beacon
    const dst = S().destination; beacon.visible = !!dst && !inInterior && gameMode === 'play';
    if (beacon.visible) { beacon.position.set(dst.x, 45, dst.z); beacon.material.opacity = 0.22 + Math.sin(performance.now() / 500) * 0.08; }
    updateGigWorld(dt); updatePumpkins(); updateBreath(dt); player.hold(wantHold());
    { const hd = HOME_DOORS[layoutOf(S()).id]; homeSign.visible = !!hd && !inInterior; if (hd) { homeSign.position.set(hd.x + hd.nz * 1.6, 0, hd.z - hd.nx * 1.6); homeSign.rotation.y = Math.atan2(hd.nx, hd.nz) + Math.PI; } }
    for (const s of Object.values(saleSigns)) s.g.visible = s.status === 'sale' && !inInterior;
    // interaction prompt
    if (gameMode === 'play' && !panels.open && !catalogue.isOpen && !mapOpen && !mapOverview && !camMode && !creator && !build.active) { target = nearestInteractable(); setPrompt(target?.label ?? ''); } else { target = null; setPrompt(''); }
    // in the dollhouse the prompt floats over the thing you can use, like a speech bubble, instead of sitting on the room
    const anchor = homeView && target?.it && !promptEl.hidden; promptEl.classList.toggle('anchored', !!anchor);
    if (anchor) { const p = juice.toScreen(new THREE.Vector3(target.it.x, 1.9, target.it.z)); promptEl.style.left = Math.round(p.x) + 'px'; promptEl.style.top = Math.round(p.y) + 'px'; } else if (promptEl.style.top) { promptEl.style.left = ''; promptEl.style.top = ''; }
    // minimap + hud
    if (gameMode === 'play' && !camMode) { mapView.draw(); updateHud(dt); }
    if (mapOpen) fullMap.draw();
    renderer.render(scene, camera);
  };
  loop();

  /* ---------- debug / test handle ---------- */
  window.__regina = {
    catalogue, settleBuildCam: () => rig.snapBuild(player),
    store, G, player, rig, city, camera, scene, renderer, phone, panels, ctx, atmo,
    get inInterior() { return inInterior; }, get mode() { return gameMode; }, get fps() { return fpsN / Math.max(0.001, fpsAcc); },
    enterInterior: (k) => enterInterior(k, { x: 0, z: 0, nx: 0, nz: 1 }), exitInterior, interactNow: interact, getTarget: () => target,
    // multi-room homes: the layout the save lives in, its rooms and lot (pure data), the move, and what the interior on screen is doing right now
    get interior() { return interior; }, get layout() { return layoutOf(S()).id; }, get rooms() { return lotOf(layoutOf(S())).rooms; }, get lot() { return lotOf(layoutOf(S())); }, moveHome: (id) => moveHome(id),
    interiorInfo: () => {
      const i = interior; if (!i) return { kind: null, cached: Object.keys(interiors) };
      const groups = i.roomGroups ?? null, calls = renderer.info.render.calls, tris = renderer.info.render.triangles;
      return { kind: i.kind, layout: i.layout?.id ?? null, stateLayout: layoutOf(S()).id, wallMode: i.wallMode ?? null, overheadMode: i.overheadMode ?? null, viewer: i.viewerRoom ?? null,
        playerRoom: i.layout ? roomAtFloor(i.layout, player.pos.x, player.pos.z)?.id ?? null : null, rooms: i.rooms?.map((r) => r.id) ?? null, visibleRooms: groups ? Object.keys(groups).filter((id) => groups[id].visible) : null,
        yardVisible: i.yard ? !!i.yard.visible : null, cached: Object.keys(interiors), calls, tris, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures,
        bounds: { ...i.bounds }, spawn: { ...i.spawn }, interactables: i.interactables.length, colliders: i.colliders.rects.length };
    },
    stationTarget: () => { const t = interior?.task; if (!t || t.target < 0) return null; const st = interior.stations[t.target]; return { x: st.x, z: st.z }; },
    setTime: (iso) => { timeBase = Date.now(); timeOverride = iso ? new Date(iso).getTime() : null; updateEnv(true); }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }),
    dbg: () => ({ mapOpen, mapOverview, camMode, creator, fading, homeView, inInterior, gameMode, panelsOpen: panels.open, phoneOpen: phone.isOpen, building: build.active, pos: [player.pos.x, player.pos.z], disableEvents: S().flags?.disableEvents, nCity: city.interactables.length, near: city.interactables.map((it) => [it.id, Math.round(Math.hypot(it.x - player.pos.x, it.z - player.pos.z)), it.radius, typeof it.enabled]).filter((r) => r[1] < 25) }),
    radio, build, SOC, POL, fullMap: () => fullMap, openMap2D: () => openFullMap(), closeMap2D: () => closeMap(), ovHub, goTab, get homeView() { return homeView; }, get mapOverview() { return mapOverview; },
    hub, startAt: (id) => { hub.select(id); }, showEvent, news: () => ctx.news(),
    tp: (x, z) => { player.teleport(x, z); rig.snap(player); }, setNextBackground: (id) => { nextBackground = id; }, setWeather: (w) => { weather = { ...weather, ...w }; updateEnv(true); }, qLevel: () => qLevel, setQuality,
    skipTitle: () => { $('btn-continue').style.display === 'none' ? newLife() : $('btn-continue').click(); },
  };
}

boot().catch((e) => { console.error(e); const t = document.getElementById('loadtxt'); if (t) t.textContent = 'Something went wrong: ' + (e?.message || e); });
