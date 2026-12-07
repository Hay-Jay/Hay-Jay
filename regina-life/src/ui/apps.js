import { ICON, APP_STYLE } from './icons.js';
import { CONTACTS, CONTACT_ORDER } from '../data/contacts.js';
import { JOBS, XP_PER_TASK, BONUS_EVERY } from '../data/jobs.js';
import { FOOD, CLOTHES, SLOTS, SLOT_KEY } from '../data/catalog.js';
import { POIS, CAT_ICON, poiById } from '../world/cityData.js';
import { MapView } from './map.js';
import { fmtMoney } from '../core/ledger.js';
import { sunTimes, hoursLabel, reginaParts, TZ } from '../core/time.js';
import { WALLPAPERS } from './wallpapers.js';
import { SKILLS, skillLevel, moodWord } from '../core/game.js';
import { GENDERS, INTERESTS, PERSONALITIES, sanitizeProfile, dreamStatus, jobFits } from '../core/profile.js';
import { BACKGROUND_BY_ID, sanitizeBackground } from '../core/background.js';
import { BILLBOARDS, BOARD_BY_ID, THEMES, AD_TIERS, AD_TIER_ORDER, rotationFor } from '../data/billboards.js';
import { adPrice, adReach, adQuote, buyAd, activeAd, moderate, validImage, MAX_AD_CHARS, MAX_IMAGE_CHARS } from '../core/ads.js';
import { drawBillboard } from '../world/textures.js';
import * as SOC from '../core/social.js';
import * as POL from '../core/politics.js';
import { RESIDENTS, RES_BY_ID } from '../data/residents.js';
import { POLICIES, CANDIDATE_BY_ID } from '../data/policies.js';
import { DESTINATIONS, DESTINATION_BY_ID } from '../data/destinations.js';
import { tripBlocked } from '../core/travel.js';
import { STATIONS } from '../data/radio.js';
import { contactIds } from '../data/contacts.js';
import { ownedTypes } from '../core/home.js';
import { homeCards, moveConfirm, planSvg } from './homes-model.js';
import * as GIGS from '../core/gigs.js';
import { canHaveLodger, sanitizeLodger, setLodger, LODGER_PAY, LODGER_NAME } from '../core/lodger.js';
import { dayKey } from '../core/daily.js';
import { safeUrl, muralNames } from '../core/sponsors.js';
import { SUPPORT_URL } from '../data/sponsors.js';
import { RESTAURANTS, RESTAURANT_BY_ID, SERVICES, ERRANDS_SOON, MAX_ITEMS } from '../data/errands.js';
import * as ERR from '../core/errands.js';
import { MARKET_STOCK } from '../data/catalog.js';
import * as PET from '../core/pets.js';
import * as CAR from '../core/car.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nav = (title, { back = false, right = '' } = {}) => `<div class="nav">${back ? `<button class="nav-back" data-act="back">${ICON.back}<span>Back</span></button>` : '<span></span>'}<h2>${title}</h2><span class="nav-right">${right}</span></div>`;
const timeAgo = (t, now) => { const m = Math.round((now - t) / 60000); return m < 1 ? 'now' : m < 60 ? `${m}m` : `${Math.round(m / 60)}h`; };
const avatar = (c, big) => `<div class="avatar ${big ? 'big' : ''}" style="background:${c.color}">${esc(c.name[0])}</div>`;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const walkEta = (m) => { const s = m / 3.1; return s < 90 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`; };
const fmtDist = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);

/**
 * Re-rendering an app keeps the scroll position unless the screen changed (its title differs), and an identical re-render is skipped
 * outright (apps redraw on every store tick, which would otherwise replace the very button a thumb is about to press).
 */
function scrollSafe(el) {
  let last = null;
  const dirty = new MutationObserver(() => {}); dirty.observe(el, { subtree: true, childList: true, attributes: true, characterData: true });
  return new Proxy(el, {
    get(t, k) { const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; },
    set(t, k, v) {
      if (k !== 'innerHTML') { t[k] = v; return true; }
      const touched = dirty.takeRecords().length > 0;                         // the app (or a handler) changed the DOM since we last drew it
      if (!touched && v === last && t.firstChild) return true;
      const sc = t.querySelector('.scroll'), y = sc ? sc.scrollTop : 0, title = t.querySelector('.nav h2')?.textContent;
      t.innerHTML = v; last = v; dirty.takeRecords();
      const n = t.querySelector('.scroll'); if (n && y && t.querySelector('.nav h2')?.textContent === title) n.scrollTop = y;
      return true;
    },
  });
}
function app(id, name, mount) { return { id, name, mount: (body, ctx, phone) => mount(scrollSafe(body), ctx, phone) }; }

/* ================= MESSAGES ================= */
const messages = app('messages', 'Messages', (body, ctx) => {
  const { store, G } = ctx; let thread = null, typing = null;
  const listView = () => {
    const s = store.state;
    const rows = contactIds(s).map((id) => { const c = CONTACTS[id], m = s.messages[id] || [], last = m[m.length - 1], un = s.unread[id] || 0; return { id, c, last, un }; })
      .sort((a, b) => (b.last?.t || 0) - (a.last?.t || 0));
    body.innerHTML = `${nav('Messages')}<div class="scroll"><div class="list">${rows.map(({ id, c, last, un }) => `<button class="row" data-th="${id}">${avatar(c)}<div class="grow"><b>${esc(c.name)}</b><p class="${un ? 'unread' : ''}">${last ? esc((last.from === 'me' ? 'You: ' : '') + last.text) : 'No messages yet'}</p></div><small>${last ? timeAgo(last.t, store.now()) : ''}</small>${un ? `<span class="dot">${un}</span>` : ''}</button>`).join('')}</div>
      <p class="fine pad">Chats are with in-game <b>NPCs</b>. Messaging real players arrives with the multiplayer server.</p></div>`;
  };
  const bubbles = () => {
    const m = store.state.messages[thread] || [];
    return m.map((x) => `<div class="bub ${x.from === 'me' ? 'me' : 'them'}">${esc(x.text)}</div>`).join('') + (typing === thread ? '<div class="bub them typing"><i></i><i></i><i></i></div>' : '');
  };
  const threadView = () => {
    const c = CONTACTS[thread];
    body.innerHTML = `${nav(esc(c.name), { back: true })}<div class="msg-scroll">${bubbles()}</div><form class="composer"><input placeholder="Message" maxlength="300" autocomplete="off" aria-label="Message"><button type="submit" aria-label="Send">${ICON.send}</button></form>`;
    const sc = body.querySelector('.msg-scroll'); sc.scrollTop = sc.scrollHeight;
  };
  const refreshThread = () => { const sc = body.querySelector('.msg-scroll'); if (!sc) return; sc.innerHTML = bubbles(); sc.scrollTop = sc.scrollHeight; };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-th]'); if (t) { thread = t.dataset.th; store.state.unread[thread] = 0; threadView(); store.commit('messages'); return; }
    if (e.target.closest('[data-act="back"]')) { thread = null; listView(); }
  });
  body.addEventListener('submit', (e) => {
    e.preventDefault(); const inp = body.querySelector('.composer input'); const v = inp.value.trim(); if (!v) return; inp.value = '';
    typing = thread; G.sendMessage(store, thread, v); SOC.chat(store, thread); refreshThread(); ctx.audio?.blip('tick');
    setTimeout(() => { typing = null; refreshThread(); }, 1900);
  });
  listView();
  return { update(topic) { if (thread) { if (store.state.unread[thread]) store.state.unread[thread] = 0; refreshThread(); } else listView(); } };
});

/* ================= PHONE (CALLS) ================= */
const phoneApp = app('phone', 'Phone', (body, ctx, phone) => {
  const { store } = ctx; let tab = 'recents';
  const render = () => {
    const s = store.state, calls = s.calls || [];
    body.innerHTML = `${nav('Phone')}<div class="seg">${['recents', 'contacts'].map((t) => `<button class="${tab === t ? 'on' : ''}" data-tab="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div class="scroll"><div class="list">${tab === 'recents'
      ? (calls.length ? calls.map((c) => `<div class="row">${avatar(CONTACTS[c.id])}<div class="grow"><b class="${c.missed ? 'red' : ''}">${esc(CONTACTS[c.id].name)}</b><p>${c.dir === 'in' ? (c.missed ? 'Missed call' : 'Incoming') : 'Outgoing'}${c.dur ? ` · ${Math.floor(c.dur / 60)}:${String(c.dur % 60).padStart(2, '0')}` : ''}</p></div><small>${timeAgo(c.t, store.now())}</small><button class="icon-btn green" data-call="${c.id}" aria-label="Call">${ICON.phone}</button></div>`).join('') : '<p class="empty">No recent calls</p>')
      : contactIds(store.state).map((id) => `<div class="row">${avatar(CONTACTS[id])}<div class="grow"><b>${esc(CONTACTS[id].name)}</b><p>${esc(CONTACTS[id].sub)}</p></div><button class="icon-btn green" data-call="${id}" aria-label="Call ${esc(CONTACTS[id].name)}">${ICON.phone}</button></div>`).join('')}</div>
      <p class="fine pad">Calls are simulated NPC calls. Voice chat with real players comes with multiplayer.</p></div>`;
    (store.state.calls || []).forEach((c) => (c.seen = true));
  };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); return; }
    const c = e.target.closest('[data-call]'); if (c) { phone.startCall(c.dataset.call); }
  });
  render();
  return { update() { render(); } };
});

/* ================= CONTACTS ================= */
const contactsApp = app('contacts', 'Contacts', (body, ctx, phone) => {
  const { store } = ctx; let sel = null;
  const render = () => {
    const s = store.state; s.saved ||= [];
    if (sel) {
      const c = CONTACTS[sel], place = c.place ? poiById[c.place] : null;
      body.innerHTML = `${nav('Contact', { back: true })}<div class="scroll center-col">${avatar(c, true)}<h1>${esc(c.name)}</h1><p class="muted">${esc(c.sub)}</p>
        <div class="actions3"><button data-do="msg">${ICON.messages}<span>message</span></button><button data-do="call">${ICON.phone}<span>call</span></button>${place ? `<button data-do="nav">${ICON.maps}<span>navigate</span></button>` : ''}</div>
        ${place ? `<div class="list inset"><div class="row"><div class="grow"><b>Address</b><p>${esc(place.name)}</p></div></div></div>` : ''}</div>`;
      return;
    }
    const saved = s.saved.map((id) => poiById[id]).filter(Boolean);
    body.innerHTML = `${nav('Contacts')}<div class="scroll"><div class="list">${contactIds(s).map((id) => `<button class="row" data-c="${id}">${avatar(CONTACTS[id])}<div class="grow"><b>${esc(CONTACTS[id].name)}</b><p>${esc(CONTACTS[id].sub)}</p></div></button>`).join('')}</div>
      <h4 class="sec">Saved Places</h4><div class="list">${saved.length ? saved.map((p) => `<button class="row" data-place="${p.id}"><div class="avatar" style="background:#e0a02f">${CAT_ICON[p.cat]}</div><div class="grow"><b>${esc(p.name)}</b><p>${fmtDist(dist(ctx.player(), p))} away</p></div></button>`).join('') : '<p class="empty">Star places in Maps to save them here</p>'}</div></div>`;
  };
  body.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]'); if (c) { sel = c.dataset.c; render(); return; }
    if (e.target.closest('[data-act="back"]')) { sel = null; render(); return; }
    const p = e.target.closest('[data-place]'); if (p) { ctx.setDestination(poiById[p.dataset.place]); phone.openApp('maps'); return; }
    const d = e.target.closest('[data-do]')?.dataset.do;
    if (d === 'msg') phone.openApp('messages'); if (d === 'call') phone.startCall(sel);
    if (d === 'nav') { ctx.setDestination(poiById[CONTACTS[sel].place]); phone.openApp('maps'); }
  });
  render();
  return { update() { if (!sel) render(); } };
});

/* ================= MAPS ================= */
const mapsApp = app('maps', 'Maps', (body, ctx, phone) => {
  const { store } = ctx; let raf, selPoi = null, q = '';
  body.innerHTML = `<div class="map-app"><div class="map-search"><span>${ICON.maps}</span><input placeholder="Search Regina" aria-label="Search places"><button data-act="full" aria-label="Full screen map">⤢</button></div><div class="map-results" hidden></div><canvas></canvas><div class="map-card" hidden></div></div>`;
  const cv = body.querySelector('canvas'), card = body.querySelector('.map-card'), res = body.querySelector('.map-results'), inp = body.querySelector('input');
  const mv = new MapView(cv, { mode: 'phone', onSelect: (p) => select(p), getState: () => ctx.mapState() });
  mv.scale = 0.2; const pl = ctx.player(); mv.focus(pl.x, pl.z + 120, 0.2);
  const dest = store.state.destination; if (dest) { selPoi = dest; mv.selected = dest.id; }
  const select = (p) => { selPoi = p; mv.selected = p.id; renderCard(); };
  const renderCard = () => {
    if (!selPoi) { card.hidden = true; return; }
    const pl = ctx.player(), d = dist(pl, selPoi), isDest = store.state.destination?.id === selPoi.id, saved = (store.state.saved ||= []).includes(selPoi.id);
    const fare = ctx.cabFare(d);
    card.hidden = false;
    card.innerHTML = `<div class="mc-top"><div><b>${esc(selPoi.name)}</b><p>${CAT_ICON[selPoi.cat] ?? '📍'} ${selPoi.cat === 'pin' ? 'Dropped pin' : selPoi.cat} · ${fmtDist(d)} · 🚶 ${walkEta(d)}</p></div>${selPoi.id !== 'custom' ? `<button class="star ${saved ? 'on' : ''}" data-act="save" aria-label="Save place">★</button>` : ''}</div>
      <div class="mc-btns"><button class="btn primary" data-act="go">${isDest ? 'Stop navigation' : 'Navigate'}</button><button class="btn" data-act="cab" ${fare > store.state.bank.balance ? 'disabled' : ''}>Quick Cab · ${fmtMoney(fare)}</button></div>
      <p class="fine">Quick Cab is an instant stand-in until the Ride app and drivers arrive.</p>`;
  };
  body.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'full') { ctx.openMap(); phone.close(); }
    if (a === 'go') { const d = store.state.destination?.id === selPoi.id; ctx.setDestination(d ? null : selPoi); renderCard(); }
    if (a === 'cab') { if (ctx.quickCab(selPoi)) { phone.close(); } else renderCard(); }
    if (a === 'save') { const s = store.state.saved; const i = s.indexOf(selPoi.id); i >= 0 ? s.splice(i, 1) : s.push(selPoi.id); store.commit('saved'); renderCard(); }
    const r = e.target.closest('[data-poi]'); if (r) { const p = poiById[r.dataset.poi]; res.hidden = true; inp.value = p.name; mv.focus(p.x, p.z, 0.5); select(p); }
  });
  inp.addEventListener('input', () => {
    q = inp.value.toLowerCase().trim();
    if (!q) { res.hidden = true; return; }
    const hits = POIS.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5);
    res.hidden = false; res.innerHTML = hits.length ? hits.map((p) => `<button data-poi="${p.id}">${p.emoji ?? CAT_ICON[p.cat]} ${esc(p.name)}<small>${fmtDist(dist(ctx.player(), p))}</small></button>`).join('') : '<p class="empty">No matches</p>';
  });
  const loop = () => { mv.draw(); raf = requestAnimationFrame(loop); }; loop();
  if (selPoi) renderCard();
  return { update() { renderCard(); }, destroy() { cancelAnimationFrame(raf); } };
});

/* ================= BANK ================= */
const CAT = { income: ['#34c98b', 'Income'], groceries: ['#ff9f43', 'Groceries'], food: ['#f7b731', 'Food delivery'], services: ['#20bf6b', 'Services'], clothing: ['#8e6bd8', 'Clothing'], transfer: ['#4da3ff', 'Transfers'], purchase: ['#ff6b81', 'Other'], travel: ['#26c6da', 'Travel'] };
const bankApp = app('bank', 'Big Sky Savings', (body, ctx) => {
  const { store, G } = ctx; let view = 'main', msg = '';
  const render = () => {
    const s = store.state, h = s.bank.history;
    if (view === 'send') {
      body.innerHTML = `${nav('Send Money', { back: true })}<div class="scroll"><form class="form" id="sendf"><label>To<select name="to">${contactIds(store.state).filter((id) => CONTACTS[id].kind === 'person').map((id) => `<option value="${id}">${esc(CONTACTS[id].name)}</option>`).join('')}</select></label>
        <label>Amount (Prairie Dollars)<input name="amt" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="0.00" required></label><p class="err">${esc(msg)}</p><button class="btn primary wide">Send</button></form>
        <p class="fine pad">Transfers are checked by the in-game ledger: positive amounts only, no overdrafts, rate-limited. Balance: ${fmtMoney(s.bank.balance)}</p></div>`;
      return;
    }
    const byCat = {}; h.filter((x) => x.type === 'debit').forEach((x) => (byCat[x.category] = (byCat[x.category] || 0) + x.amount));
    const tot = Object.values(byCat).reduce((a, b) => a + b, 0) || 1;
    body.innerHTML = `${nav('Big Sky Savings')}<div class="scroll"><div class="card bal"><small>Chequing · ••4521</small><div class="amt">${fmtMoney(s.bank.balance)}</div><small>Prairie Dollars (fictional in-game currency)</small></div>
      <div class="actions3"><button data-act="send">${ICON.send}<span>send</span></button><button data-act="jobs">${ICON.jobs}<span>earn</span></button><button data-act="shop">${ICON.inventory}<span>spend</span></button></div>
      ${Object.keys(byCat).length ? `<h4 class="sec">Spending</h4><div class="stack">${Object.entries(byCat).map(([k, v]) => `<i style="flex:${v / tot};background:${(CAT[k] || CAT.purchase)[0]}" title="${(CAT[k] || CAT.purchase)[1]}"></i>`).join('')}</div><div class="legend">${Object.entries(byCat).map(([k, v]) => `<span><i style="background:${(CAT[k] || CAT.purchase)[0]}"></i>${(CAT[k] || CAT.purchase)[1]} ${fmtMoney(v)}</span>`).join('')}</div>` : ''}
      <h4 class="sec">Transactions</h4><div class="list">${h.length ? h.slice(0, 40).map((x) => `<div class="row"><div class="avatar sm" style="background:${(CAT[x.category] || CAT.purchase)[0]}">${x.type === 'credit' ? '↓' : '↑'}</div><div class="grow"><b>${esc(x.memo)}</b><p>${new Date(x.t).toLocaleTimeString('en-CA', { timeZone: TZ, hour: 'numeric', minute: '2-digit' })} · ${(CAT[x.category] || CAT.purchase)[1]}</p></div><b class="${x.type === 'credit' ? 'green' : ''}">${x.type === 'credit' ? '+' : '−'}${fmtMoney(x.amount)}</b></div>`).join('') : '<p class="empty">No transactions yet</p>'}</div></div>`;
  };
  body.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act; if (!a) return;
    if (a === 'send') { view = 'send'; msg = ''; render(); } else if (a === 'back') { view = 'main'; render(); }
    else if (a === 'jobs') ctx.phone().openApp('jobs'); else if (a === 'shop') ctx.toast('Visit Prairie Corner Market or Prairie Threads on Victoria Ave.', 'info');
  });
  body.addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target), cents = Math.round(parseFloat(f.get('amt')) * 100);
    const r = G.transferTo(store, f.get('to'), cents);
    if (r.ok) { ctx.audio?.blip('cash'); ctx.toast(`Sent ${fmtMoney(cents)}`, 'good'); view = 'main'; } else { msg = r.error; ctx.audio?.blip('error'); }
    render();
  });
  render();
  return { update(topic) { if (view === 'main') render(); } };
});

/* ================= JOBS ================= */
const jobsApp = app('jobs', 'Jobs', (body, ctx, phone) => {
  const { store, G } = ctx; let tab = 'browse';
  const render = () => {
    const s = store.state, j = s.job.active, ap = s.job.application;
    if (j && tab === 'browse' && !body.dataset.touched) tab = 'mine';
    let inner = '';
    if (tab === 'mine' && j) {
      const def = JOBS[j.id], lvl = def.levels[j.level], next = def.levels[j.level + 1], sh = s.job.shift;
      const pct = next ? Math.min(100, ((j.xp - lvl.xpNeeded) / (next.xpNeeded - lvl.xpNeeded)) * 100) : 100;
      inner = `<div class="card job-card"><small>${esc(def.employer)}</small><h3>${esc(def.title)}</h3><p class="lvl">${esc(lvl.name)} · ${fmtMoney(G.wageFor(store, lvl))} / shift</p>
        <div class="progress"><i style="width:${pct}%"></i></div><small>${next ? `${j.xp}/${next.xpNeeded} XP to ${esc(next.name)}` : 'Top level reached'} · ${j.shifts} shifts completed</small>
        <ol class="ladder">${def.levels.map((l, i) => `<li class="${i < j.level ? 'done' : i === j.level ? 'now' : ''}"><span>${i < j.level ? '✓' : i === j.level ? '★' : i + 1}</span><b>${esc(l.name)}</b><small>${fmtMoney(G.wageFor(store, l))}</small></li>`).join('')}</ol>
        <small>⭐ Every ${BONUS_EVERY}th shift: employee of the week bonus (${BONUS_EVERY - (j.shifts % BONUS_EVERY)} to go)</small></div>
        ${sh ? `<div class="card shift"><b>Shift in progress</b><p>${sh.tasksDone} / ${sh.tasksTotal} tasks done</p><div class="progress"><i style="width:${(sh.tasksDone / sh.tasksTotal) * 100}%"></i></div><small>${sh.tasksDone >= sh.tasksTotal ? 'Return to the counter to clock out.' : 'Carry stock from the back to the highlighted shelf.'}</small></div>`
        : `<div class="card"><b>Next shift</b><p>${lvl.tasks} tasks · pay ${fmtMoney(G.wageFor(store, lvl))}</p><small>Go to ${esc(def.employer)}, then talk to staff at the counter to clock in. Pay is deposited only after the work is done.</small></div>`}
        <div class="mc-btns"><button class="btn primary" data-act="nav">Navigate to work</button><button class="btn danger" data-act="quit">Quit job</button></div>`;
    } else {
      inner = (ap ? `<div class="card ${ap.status === 'offered' ? 'offer' : ''}"><small>Application</small><h3>${esc(JOBS[ap.id].title)}</h3><p>${ap.status === 'pending' ? 'Under review… the employer will contact you shortly.' : `Offer: ${fmtMoney(G.wageFor(store, JOBS[ap.id].levels[0]))} per shift`}</p>${ap.status === 'offered' ? '<div class="mc-btns"><button class="btn primary" data-act="accept">Accept offer</button><button class="btn" data-act="decline">Decline</button></div>' : ''}</div>` : '')
        + Object.values(JOBS).map((d) => `<div class="card job"><div class="jt"><div class="avatar" style="background:${CONTACTS[d.contact].color}">${d.employer[0]}</div><div><h3>${esc(d.title)}</h3><small>${esc(d.employer)}</small>${jobFits(s, d.id) ? '<span class="fit-tag">⭐ Fits your interests</span>' : ''}</div></div><p>${esc(d.blurb)}</p>
          <div class="chips">${d.levels.map((l) => `<span>${esc(l.name)} ${fmtMoney(G.wageFor(store, l))}</span>`).join('')}</div>
          <button class="btn primary wide" data-apply="${d.id}" ${j || ap ? 'disabled' : ''}>${j ? 'Already employed' : ap ? 'Application in progress' : 'Apply'}</button></div>`).join('')
        + '<p class="fine pad">More careers (delivery, rideshare, office, trades…) arrive in later milestones.</p>';
    }
    body.innerHTML = `${nav('Jobs')}<div class="seg"><button class="${tab === 'browse' ? 'on' : ''}" data-tab="browse">Openings</button><button class="${tab === 'mine' ? 'on' : ''}" data-tab="mine" ${j ? '' : 'disabled'}>My Job</button></div><div class="scroll">${inner}</div>`;
  };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t && !t.disabled) { tab = t.dataset.tab; body.dataset.touched = 1; render(); return; }
    const ap = e.target.closest('[data-apply]'); if (ap) { const r = G.applyForJob(store, ap.dataset.apply); ctx.toast(r.ok ? 'Application sent!' : r.error, r.ok ? 'good' : 'warn'); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'accept') { G.acceptOffer(store); ctx.audio?.blip('ok'); ctx.toast('Welcome aboard!', 'good'); tab = 'mine'; render(); }
    if (a === 'decline') { G.declineOffer(store); }
    if (a === 'quit') { G.quitJob(store); tab = 'browse'; body.dataset.touched = ''; render(); }
    if (a === 'nav') { const d = JOBS[store.state.job.active.id]; ctx.setDestination(poiById[d.place]); phone.openApp('maps'); }
  });
  render();
  return { update() { render(); } };
});

/* ================= CAMERA (handled by game: full-screen viewfinder) ================= */
const cameraApp = app('camera', 'Camera', (body, ctx, phone) => {
  queueMicrotask(() => { phone.closeApp(true); phone.close(); ctx.startCamera(); });
  return {};
});

/* ================= PHOTOS ================= */
const photosApp = app('photos', 'Photos', (body, ctx) => {
  const { store } = ctx; let sel = null;
  const render = () => {
    const ph = store.state.photos;
    if (sel !== null && ph[sel]) { body.innerHTML = `${nav('Photo', { back: true, right: `<button class="nav-act red" data-act="del" aria-label="Delete">${ICON.trash}</button>` })}<div class="viewer"><img src="${ph[sel].data}" alt="Photo"><a class="btn primary wide" href="${ph[sel].data}" download="regina-life-${ph[sel].id}.jpg">Save image</a><small>${new Date(ph[sel].t).toLocaleString('en-CA', { timeZone: TZ })}</small></div>`; return; }
    sel = null;
    body.innerHTML = `${nav('Photos')}<div class="scroll">${ph.length ? `<div class="grid3">${ph.map((p, i) => `<button data-i="${i}"><img src="${p.data}" alt="Photo ${i + 1}" loading="lazy"></button>`).join('')}</div>` : '<p class="empty big">No photos yet.<br>Open the Camera app to capture the city.</p>'}<p class="fine pad">${ph.length} photo${ph.length === 1 ? '' : 's'} · stored on this device</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const i = e.target.closest('[data-i]'); if (i) { sel = +i.dataset.i; render(); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'back') { sel = null; render(); } if (a === 'del') { store.state.photos.splice(sel, 1); sel = null; store.commit('photos'); render(); }
  });
  render();
  return { update() { render(); } };
});

/* ================= WEATHER ================= */
const weatherApp = app('weather', 'Weather', (body, ctx) => {
  const render = () => {
    const w = ctx.weather(), c = ctx.clock(), st = sunTimes(c.date);
    body.innerHTML = `<div class="wx ${w.kind}">${nav('Regina, SK')}<div class="scroll"><div class="wx-main"><div class="wx-ic">${w.icon}</div><div class="wx-t">${w.temp}°</div><p>${esc(w.text)}</p><small>H ${w.hi}° · L ${w.lo}° · Feels like ${w.feels}°</small></div>
      <div class="wx-grid"><div><small>Wind</small><b>${w.wind} km/h</b></div><div><small>Cloud cover</small><b>${Math.round(w.cloud)}%</b></div><div><small>Sunrise</small><b>${hoursLabel(st.sunrise)}</b></div><div><small>Sunset</small><b>${hoursLabel(st.sunset)}</b></div></div>
      <div class="src ${w.live ? 'live' : 'sim'}">${w.live ? `● LIVE · ${esc(w.source)}` : '◐ SIMULATED — live weather unavailable. Not real data.'}</div>
      <button class="btn wide" data-act="refresh">Refresh</button><p class="fine pad">In-game sky, rain and snow follow this report. Time zone: America/Regina.</p></div></div>`;
  };
  body.addEventListener('click', async (e) => { if (e.target.closest('[data-act="refresh"]')) { await ctx.refreshWeather(); render(); } });
  render();
  return { update() { render(); } };
});

/* ================= CALENDAR ================= */
const HOLIDAYS = (y) => {
  const firstMon = (m) => { const d = new Date(Date.UTC(y, m, 1)); return 1 + ((8 - d.getUTCDay()) % 7); };
  return { [`${y}-01-01`]: "New Year's Day", [`${y}-07-01`]: 'Canada Day', [`${y}-11-11`]: 'Remembrance Day', [`${y}-12-25`]: 'Christmas Day', [`${y}-08-${String(firstMon(7)).padStart(2, '0')}`]: 'Saskatchewan Day', [`${y}-09-30`]: 'Truth & Reconciliation Day' };
};
const calendarApp = app('calendar', 'Calendar', (body, ctx) => {
  const { store } = ctx; let adding = false;
  const render = () => {
    const c = ctx.clock(), y = c.year, m = c.month, today = c.day, first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const key = (d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, hol = HOLIDAYS(y), ev = store.state.calendar;
    const todayKey = key(today), s = store.state, j = s.job.active, st = sunTimes(c.date);
    const mname = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, month: 'long', year: 'numeric' }).format(c.date);
    let cells = ''; for (let i = 0; i < first; i++) cells += '<i></i>';
    for (let d = 1; d <= days; d++) { const k = key(d); cells += `<button class="${d === today ? 'today' : ''} ${hol[k] || ev.some((e) => e.date === k) ? 'has' : ''}" data-d="${k}">${d}</button>`; }
    const upcoming = ev.filter((e) => e.date >= todayKey).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    body.innerHTML = `${nav(esc(mname), { right: `<button class="nav-act" data-act="add" aria-label="Add event">${ICON.plus}</button>` })}<div class="scroll"><div class="cal"><div class="dow">${'SMTWTFS'.split('').map((d) => `<span>${d}</span>`).join('')}</div><div class="days">${cells}</div></div>
      ${adding ? `<form class="form" id="evf"><label>Title<input name="t" required maxlength="40" placeholder="e.g. Coffee with Dani"></label><label>Date<input name="d" type="date" value="${todayKey}" required></label><label>Time<input name="tm" type="time" value="${String(c.hour).padStart(2, '0')}:00" required></label><button class="btn primary wide">Add</button></form>` : ''}
      <h4 class="sec">Today</h4><div class="list">
        ${hol[todayKey] ? `<div class="row"><div class="avatar sm" style="background:#e63946">🎉</div><div class="grow"><b>${esc(hol[todayKey])}</b></div></div>` : ''}
        <div class="row"><div class="avatar sm" style="background:#f5a623">☀</div><div class="grow"><b>Daylight</b><p>Sunrise ${hoursLabel(st.sunrise)} · Sunset ${hoursLabel(st.sunset)}</p></div></div>
        ${j ? `<div class="row"><div class="avatar sm" style="background:#ef6c1a">💼</div><div class="grow"><b>${esc(JOBS[j.id].title)}</b><p>${s.job.shift ? `Shift ${s.job.shift.tasksDone}/${s.job.shift.tasksTotal}` : 'Shift available — clock in at work'}</p></div></div>` : ''}
      </div>
      <h4 class="sec">Upcoming</h4><div class="list">${upcoming.length ? upcoming.map((e) => `<div class="row"><div class="avatar sm" style="background:#4da3ff">${e.date.slice(8)}</div><div class="grow"><b>${esc(e.title)}</b><p>${e.date} · ${e.time}</p></div><button class="icon-btn" data-del="${e.id}" aria-label="Delete">${ICON.close}</button></div>`).join('') : '<p class="empty">Nothing scheduled</p>'}</div></div>`;
  };
  body.addEventListener('click', (e) => {
    if (e.target.closest('[data-act="add"]')) { adding = !adding; render(); return; }
    const d = e.target.closest('[data-del]'); if (d) { store.state.calendar = store.state.calendar.filter((x) => x.id !== d.dataset.del); store.commit('calendar'); render(); }
  });
  body.addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    store.state.calendar.push({ id: 'ev' + Date.now().toString(36), title: String(f.get('t')).slice(0, 40), date: f.get('d'), time: f.get('tm') }); adding = false; store.commit('calendar'); ctx.toast('Event added', 'good'); render();
  });
  render();
  return { update() { if (!adding) render(); } };
});

/* ================= INVENTORY ================= */
const inventoryApp = app('inventory', 'Inventory', (body, ctx) => {
  const { store, G } = ctx; let tab = 'food';
  const render = () => {
    const s = store.state, inv = Object.entries(s.inventory);
    const n = s.needs;
    body.innerHTML = `${nav('Inventory')}<div class="needs-row">${[['⚡ Energy', n.energy], ['🍽️ Hunger', n.hunger], ['🙂 Mood', n.mood]].map(([l, v]) => `<div><small>${l}</small><div class="bar"><i style="width:${v}%"></i></div></div>`).join('')}</div>
      <div class="seg"><button class="${tab === 'food' ? 'on' : ''}" data-tab="food">Food</button><button class="${tab === 'wardrobe' ? 'on' : ''}" data-tab="wardrobe">Wardrobe</button></div><div class="scroll">${tab === 'food'
      ? `<div class="list">${inv.length ? inv.map(([id, q]) => `<div class="row"><div class="avatar sm emoji">${FOOD[id].icon}</div><div class="grow"><b>${FOOD[id].name} ×${q}</b><p>+${FOOD[id].hunger} hunger${FOOD[id].energy > 5 ? ` · +${FOOD[id].energy} energy` : ''}</p></div><button class="btn small" data-eat="${id}">Eat</button></div>`).join('') : '<p class="empty big">Your bag is empty.<br>Buy groceries at Prairie Corner Market, or order delivery in the Errands app.</p>'}</div>`
      : `<div class="list">${s.wardrobe.map((id) => CLOTHES[id]).filter((c) => !c.id.startsWith('none_')).map((c) => { const on = s.player.look[SLOT_KEY[c.slot]] === c.id; return `<div class="row"><div class="swatch" style="background:${c.color}"></div><div class="grow"><b>${esc(c.name)}</b><p>${c.slot}</p></div><button class="btn small ${on ? 'on' : ''}" data-eq="${c.id}">${on ? 'Worn' : 'Wear'}</button></div>`; }).join('')}</div>`}</div>`;
  };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); return; }
    const eat = e.target.closest('[data-eat]'); if (eat) { const r = G.consume(store, eat.dataset.eat); if (r.ok) { ctx.audio?.blip('ok'); ctx.toast(`Ate ${r.food.name}`, 'good'); } return; }
    const eq = e.target.closest('[data-eq]'); if (eq) { G.equip(store, eq.dataset.eq); }
  });
  render();
  return { update() { render(); } };
});

/* ================= SETTINGS ================= */
const settingsApp = app('settings', 'Settings', (body, ctx) => {
  const { store } = ctx; let confirmReset = false;
  const render = () => {
    const s = store.state, p = s.phone, st = s.settings;
    body.innerHTML = `${nav('Settings')}<div class="scroll"><h4 class="sec">Wallpaper</h4><div class="wps">${WALLPAPERS.map((w, i) => `<button class="${p.wallpaper === i ? 'on' : ''}" data-wp="${i}" style="background:${w.css}" aria-label="${w.name}"><span>${w.name}</span></button>`).join('')}</div>
      <h4 class="sec">Phone</h4><div class="list"><label class="row sw"><div class="grow"><b>Focus (Do Not Disturb)</b></div><input type="checkbox" data-k="dnd" ${p.dnd ? 'checked' : ''}></label><label class="row"><div class="grow"><b>Volume</b></div><input type="range" min="0" max="1" step="0.05" value="${p.volume}" data-sl="volume"></label></div>
      <h4 class="sec">Game</h4><div class="list">
        <label class="row"><div class="grow"><b>Graphics quality</b><p>Auto adapts to your device</p></div><select data-s="quality">${['auto', 'low', 'medium', 'high'].map((q) => `<option ${st.quality === q ? 'selected' : ''}>${q}</option>`).join('')}</select></label>
        <label class="row"><div class="grow"><b>Time of day</b><p>Live follows the real Regina clock</p></div><select data-s="timeMode"><option value="live" ${st.timeMode === 'live' ? 'selected' : ''}>Live Regina</option><option value="fast" ${st.timeMode === 'fast' ? 'selected' : ''}>Fast (1 min = 1 hr)</option></select></label>
        <label class="row sw"><div class="grow"><b>Auto-centre camera</b></div><input type="checkbox" data-s="autoCenter" ${st.autoCenter !== false ? 'checked' : ''}></label>
        <label class="row sw"><div class="grow"><b>Ambient sound</b><p>Wind, birds, rain and the city hum</p></div><input type="checkbox" data-s="ambience" ${st.ambience !== false ? 'checked' : ''}></label>
        <label class="row sw"><div class="grow"><b>Bundle up in the cold</b><p>Outside at -5° or colder you wear the warmest things you own</p></div><input type="checkbox" data-s="bundle" ${st.bundle !== false ? 'checked' : ''}></label>
        <label class="row sw"><div class="grow"><b>Quiet mode</b><p>No surprise life events</p></div><input type="checkbox" data-s="quiet" ${st.quiet ? 'checked' : ''}></label></div>
      <h4 class="sec">Controls</h4><div class="list ctl"><p><b>Move</b> WASD / arrows · <b>Run</b> Shift · <b>Look</b> drag · <b>Zoom</b> wheel</p><p><b>Interact</b> E · <b>Phone</b> P · <b>Map</b> M · <b>Outfit</b> C · <b>Photo mode</b> V</p><p>Touch: left stick moves, drag the right side to look, pinch to zoom.</p></div>
      <h4 class="sec">About</h4><div class="list ctl"><p>Prairie Dollars are a <b>fictional</b> in-game currency with no real-world value. No real money is ever charged.</p><p>Weather: <b>Open-Meteo</b> live data when reachable, otherwise a clearly-labelled simulation. Map/coordinates are approximate and stylised.</p><p>Single-player build · all progress saved on this device.</p></div>
      <button class="btn danger wide" data-act="reset">${confirmReset ? 'Tap again to erase save & restart' : 'Erase save & start over'}</button></div>`;
  };
  body.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wp]'); if (w) { store.state.phone.wallpaper = +w.dataset.wp; store.commit('phone'); render(); return; }
    if (e.target.closest('[data-act="reset"]')) { if (!confirmReset) { confirmReset = true; render(); setTimeout(() => { confirmReset = false; }, 4000); } else { ctx.resetGame(); } }
  });
  body.addEventListener('change', (e) => {
    const t = e.target, s = store.state;
    if (t.dataset.k) { s.phone[t.dataset.k] = t.checked; store.commit('phone'); }
    if (t.dataset.s) { const v = t.type === 'checkbox' ? t.checked : t.value; s.settings[t.dataset.s] = v; store.commit('settings'); ctx.applySettings?.(); }
  });
  body.addEventListener('input', (e) => { const t = e.target; if (t.dataset.sl) { store.state.phone[t.dataset.sl] = +t.value; store.commit('phone-quiet'); } });
  render();
  return { update(topic) { if (topic !== 'phone-quiet') render(); } };
});


/* ================= LIFE (needs · skills · milestones) ================= */
const MILESTONES = [
  ['💼', 'Get a job', (s) => !!s.job.active || (s.job.active === null && false)],
  ['💵', 'Earn your first paycheque', (s) => s.bank.history.some((h) => h.memo?.startsWith('Payroll'))],
  ['🏅', 'Get promoted', (s) => (s.job.active?.level ?? 0) >= 1],
  ['👕', 'Own 6 clothing items', (s) => s.wardrobe.length >= 6],
  ['💪', 'Reach Fitness level 3', (s) => skillLevel(s.skills?.fitness || 0) >= 3],
  ['🍳', 'Reach Cooking level 2', (s) => skillLevel(s.skills?.cooking || 0) >= 2],
  ['🗣️', 'Reach Charisma level 3', (s) => skillLevel(s.skills?.charisma || 0) >= 3],
  ['📸', 'Take 3 photos', (s) => s.photos.length >= 3],
  ['📢', 'Run a billboard ad', (s) => s.bank.history.some((h) => h.category === 'advertising')],
  ['💰', 'Save $5,000', (s) => s.bank.balance >= 500000],
];
/** Your story (core/profile.js, core/background.js): who you are, the family you came from, your dream's progress, and ideas that fit you. */
function storyCard(s) {
  const pr = sanitizeProfile(s.profile), bg = sanitizeBackground(s.background), b = bg && BACKGROUND_BY_ID[bg.tier], g = GENDERS[s.player?.gender], d = dreamStatus(s);
  if (!b && !pr.interests.length && !d && !g) return '';
  const tips = pr.interests.map((id) => `<li>${INTERESTS[id].icon} ${esc(INTERESTS[id].tip)}</li>`).join('');
  return `<div class="card story"><h4>Your story</h4>
    <p>${g ? `${esc(g.name)} · ${esc(g.pronouns)}` : 'They/them'}${pr.personality ? ` · ${PERSONALITIES[pr.personality].icon} ${esc(PERSONALITIES[pr.personality].name)}` : ''}${b ? ` · ${b.icon} ${esc(b.name)} family` : ''}</p>
    ${pr.interests.length ? `<div class="chips">${pr.interests.map((id) => `<span>${INTERESTS[id].icon} ${esc(INTERESTS[id].name)}</span>`).join('')}</div>` : ''}
    ${bg?.allowanceLeft ? `<p class="fine">💌 Allowance from home: ${fmtMoney(bg.allowancePer)} a day, ${bg.allowanceLeft} more day${bg.allowanceLeft > 1 ? 's' : ''}.</p>` : ''}
    ${d ? `<div class="dream"><b>${d.icon} ${esc(d.name)}</b><small>${esc(d.goal)}${d.done ? ' · come true! 🎉' : ''}</small><div class="bar"><i style="width:${Math.round(d.progress * 100)}%"></i></div></div>` : ''}
    ${tips ? `<h4>Ideas for you</h4><ul class="story-tips">${tips}</ul>` : ''}</div>`;
}
const lifeApp = app('life', 'Life', (body, ctx) => {
  const { store } = ctx;
  const render = () => {
    const s = store.state, n = s.needs, word = moodWord(n), face = { Thriving: '🤩', Content: '🙂', Meh: '😐', Struggling: '😟', Miserable: '😩' }[word];
    const bar = (icon, label, v) => `<div class="need"><span>${icon}</span><div class="grow"><small>${label}</small><div class="bar ${v < 20 ? 'low' : ''}"><i style="width:${Math.round(v)}%"></i></div></div><b>${Math.round(v)}</b></div>`;
    const done = MILESTONES.filter(([, , f]) => f(s)).length;
    body.innerHTML = `${nav('Life')}<div class="scroll"><div class="card lifehead"><div class="face">${face}</div><div><h3>${esc(s.player.name)}</h3><p>${word} · ${esc(ctx.jobTitle() || 'Between jobs')}</p></div></div>
      ${storyCard(s)}
      <div class="card">${bar('⚡', 'Energy', n.energy)}${bar('🍽️', 'Hunger', n.hunger)}${bar('🚿', 'Hygiene', n.hygiene ?? 0)}${bar('🎉', 'Fun', n.fun ?? 0)}${bar('🙂', 'Mood', n.mood)}</div>
      <h4 class="sec">Skills</h4><div class="list">${Object.entries(SKILLS).map(([k, d]) => { const xp = s.skills?.[k] || 0, lv = skillLevel(xp), lo = 10 * lv * (lv + 1), hi = 10 * (lv + 1) * (lv + 2); return `<div class="row"><div class="avatar sm emoji">${d.icon}</div><div class="grow"><b>${d.name} · Lv ${lv}</b><p>${d.blurb}</p><div class="progress thin"><i style="width:${lv >= 10 ? 100 : ((xp - lo) / (hi - lo)) * 100}%"></i></div></div></div>`; }).join('')}</div>
      <h4 class="sec">Milestones · ${done}/${MILESTONES.length}</h4><div class="list">${MILESTONES.map(([ic, t, f]) => { const ok = f(s); return `<div class="row ${ok ? '' : 'dim'}"><div class="avatar sm emoji">${ok ? '✅' : ic}</div><div class="grow"><b>${t}</b></div></div>`; }).join('')}</div>
      <p class="fine pad">Tip: take a shower, eat, work out and have fun to keep your mood up. Neglected needs drag your mood down.</p></div>`;
  };
  render(); return { update() { render(); } };
});

/* ================= NEWS ================= */
const newsApp = app('news', 'Prairie News', (body, ctx) => {
  const render = () => {
    const items = ctx.news(), [top, ...rest] = items;
    body.innerHTML = `${nav('Prairie News')}<div class="scroll"><div class="card hero ${top.tag === 'ALERT' ? 'alert' : ''}"><small>${top.tag}</small><div class="hi">${top.icon}</div><h3>${esc(top.title)}</h3><p>${esc(top.body)}</p></div>
      <div class="list">${rest.map((n) => `<div class="row"><div class="avatar sm emoji">${n.icon}</div><div class="grow"><b>${esc(n.title)}</b><p class="wrap">${esc(n.body)}</p></div><small>${n.tag}</small></div>`).join('')}</div>
      <p class="fine pad">Weather, date and daylight are real for Regina (when live). All other headlines are fictional.</p></div>`;
  };
  render(); return { update() { render(); } };
});

/* ================= ADS (billboards) ================= */
const adsApp = app('ads', 'Ads', (body, ctx, phone) => {
  const { store } = ctx; let sel = ctx.adsFocus || null; ctx.adsFocus = null;
  let form = { text: '', theme: 'prairie', image: null, err: '', busy: false };
  const left = (t) => { const h = Math.max(0, (t - store.now()) / 3.6e6); return h >= 24 ? `${Math.round(h / 24)}d ${Math.round(h % 24)}h left` : `${Math.max(1, Math.round(h))}h left`; };
  const tierDot = { standard: 'linear-gradient(135deg,#0b8f86,#2a74d6)', big: 'linear-gradient(135deg,#6a2cff,#ff2d95)', landmark: 'linear-gradient(135deg,#ffb347,#ff5a5f)' };
  const list = () => {
    const s = store.state, now = store.now(), mine = BILLBOARDS.filter((b) => activeAd(s, b.id, now));
    body.innerHTML = `${nav('Ads')}<div class="scroll">
      ${mine.length ? `<h4 class="sec">On air now</h4><div class="list">${mine.map((b) => { const a = s.ads[b.id]; return `<button class="row" data-b="${b.id}"><div class="avatar sm" style="background:linear-gradient(135deg,${THEMES[a.theme][0]},${THEMES[a.theme][1]})">${a.image ? '🖼️' : '📢'}</div><div class="grow"><b>“${esc(a.text)}”</b><p>${esc(b.name)} · ${left(a.until)}</p></div></button>`; }).join('')}</div>` : ''}
      ${AD_TIER_ORDER.map((tid) => { const t = AD_TIERS[tid], boards = BILLBOARDS.filter((b) => b.adTier === tid); return `<h4 class="sec">${esc(t.name)} · ${fmtMoney(t.price)} / ${t.days} days</h4><p class="fine pad">${esc(t.blurb)} Up to ${t.maxRotation} ads share the screen.</p><div class="list">${boards.map((b) => { const a = activeAd(s, b.id, now); return `<button class="row" data-b="${b.id}"><div class="avatar sm" style="background:${tierDot[tid]}">📢</div><div class="grow"><b>${esc(b.name)}</b><p>${a ? `<span class="ok">● On air</span> · ${left(a.until)}` : `Free to book · ${t.size.label}`}</p></div></button>`; }).join('')}</div>`; }).join('')}
      <div class="card"><b>Own a real Regina business?</b><p>Put it on these boards: about <b>CA$${(AD_TIERS.standard.realMoney.cents / 100).toFixed(0)}</b> per 7 days for a Standard board, <b>CA$${(AD_TIERS.big.realMoney.cents / 100).toFixed(0)}</b> for a Big board and <b>CA$${(AD_TIERS.landmark.realMoney.cents / 100).toFixed(0)}</b> for a Landmark board, clearly labelled Sponsored. Booking happens on our Advertise page, outside the game, and never touches your Prairie Dollars.</p><a class="btn primary wide" href="./advertise.html" target="_blank" rel="noopener">Advertise your business</a></div>
      <p class="fine pad">Here, billboards are paid in Prairie Dollars only. Boards rotate your ad with in-game sponsor ads. Reach numbers are simulated.</p></div>`;
  };
  const detail = () => {
    const b = BOARD_BY_ID[sel], s = store.state, now = store.now(), a = activeAd(s, sel, now), q = adQuote(sel, s), t = q.tier, price = q.price;
    body.innerHTML = `${nav(esc(b.name), { back: true })}<div class="scroll"><canvas class="bbprev" width="480" height="240"></canvas>
      <div class="card tiercard"><div class="tc-top"><span class="tc-badge" style="background:${tierDot[b.adTier]}">${esc(t.name)}</span><span class="tc-price">${fmtMoney(price)}<small> / ${q.days} days</small></span></div>
        <p>${esc(t.size.label)} · shares the screen with up to ${q.maxRotation - 1} in-game sponsor${q.maxRotation > 2 ? 's' : ''} (about ${Math.round(q.airtime * 100)}% of the time for your ad) · 👁️ about <b>${q.reach.toLocaleString()}</b> simulated views.</p></div>
      ${a ? `<div class="card"><b>● On air</b><p>“${esc(a.text)}” — ${left(a.until)}</p><small>Your ad is rotating on this board. Go and see it!</small></div><button class="btn wide" data-act="go">Navigate there</button>`
      : `<div class="form"><label>Your message <small>(<span id="cnt">${form.text.length}</span>/${MAX_AD_CHARS})</small><input id="adtext" maxlength="${MAX_AD_CHARS}" value="${esc(form.text)}" placeholder="e.g. Best bannock in Regina!" autocomplete="off"></label>
        <label>Colours</label><div class="swatches">${Object.entries(THEMES).map(([k, [c1, c2]]) => `<button class="sw ${form.theme === k ? 'on' : ''}" data-theme="${k}" style="background:linear-gradient(135deg,${c1},${c2})" aria-label="${k}"></button>`).join('')}</div>
        <label>Picture <small>(optional)</small></label><div class="adpic">${form.image ? `<img alt="Your picture" src="${form.image}"><button class="btn small" data-act="rmimg">Remove</button>` : `<button class="btn small" data-act="pick">📷 Add a picture</button><small>JPEG/PNG, cropped to fit the board. Only you can see it until accounts arrive.</small>`}<input id="adimg" type="file" accept="image/*" hidden></div>
        <p class="meta">Balance ${fmtMoney(s.bank.balance)}</p><p class="err">${esc(form.err)}</p>
        <button class="btn primary wide" data-act="book" ${price > s.bank.balance || form.busy ? 'disabled' : ''}>Book 7 days · ${fmtMoney(price)}</button>${price > s.bank.balance ? `<p class="fine">Need ${fmtMoney(price - s.bank.balance)} more.</p>` : ''}</div>
      <button class="btn wide" data-act="go">Navigate there</button>`}</div>`;
    previewDraw();
  };
  let prevT = 0;
  const previewDraw = () => {
    const cv = body.querySelector('.bbprev'); if (!cv) return; const b = BOARD_BY_ID[sel], s = store.state, a = activeAd(s, sel, store.now()), tx = form.text.trim();
    const mine = a ? a : tx.length >= 3 || form.image ? { text: tx.length >= 3 ? tx : 'Your message here', theme: form.theme, image: form.image } : null;
    const slots = rotationFor(b, mine); const ad = slots[prevT % slots.length];
    cv.height = Math.round(cv.width * (b.tier === 'mega' ? 7.5 / 15 : 5.25 / 10.5)); drawBillboard(cv, ad, { tier: b.tier, onImage: previewDraw }, THEMES);
  };
  const tick = setInterval(() => { if (sel && body.querySelector('.bbprev')) { prevT++; previewDraw(); } }, 2500);
  /** Crop to the board's shape, shrink and re-encode as JPEG so it fits the save file. */
  const toJpeg = (file) => new Promise((resolve, reject) => {
    const b = BOARD_BY_ID[sel], aspect = b.tier === 'mega' ? 2 : 2, im = new Image(), url = URL.createObjectURL(file);
    im.onload = () => {
      URL.revokeObjectURL(url); let W = 720;
      for (let tries = 0; tries < 6; tries++) {
        const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W / aspect); const g = c.getContext('2d'), k = Math.max(c.width / im.width, c.height / im.height);
        g.drawImage(im, (c.width - im.width * k) / 2, (c.height - im.height * k) / 2, im.width * k, im.height * k);
        const out = c.toDataURL('image/jpeg', 0.8 - tries * 0.08); if (validImage(out)) { resolve(out); return; } W = Math.round(W * 0.8);
      }
      reject(new Error('That picture is too detailed to fit. Try a simpler one.'));
    };
    im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that picture.')); }; im.src = url;
  });
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-b]'); if (b) { sel = b.dataset.b; form.err = ''; detail(); return; }
    const th = e.target.closest('[data-theme]'); if (th) { form.theme = th.dataset.theme; detail(); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'back') { sel = null; list(); }
    if (a === 'pick') body.querySelector('#adimg')?.click();
    if (a === 'rmimg') { form.image = null; detail(); }
    if (a === 'go') { const bb = BOARD_BY_ID[sel]; ctx.setDestination({ id: 'bb_' + bb.id, name: `Billboard · ${bb.name}`, x: bb.x + Math.sin(bb.yaw) * 10, z: bb.z + Math.cos(bb.yaw) * 10 }); phone.openApp('maps'); }
    if (a === 'book') {
      const m = moderate(form.text); if (!m.ok) { form.err = m.error; ctx.audio?.blip('error'); detail(); return; }
      const r = buyAd(store, sel, 7, m.text, form.theme, store.now(), form.image); if (!r.ok) { form.err = r.error; ctx.audio?.blip('error'); detail(); return; }
      ctx.audio?.blip('cash'); ctx.toast('Billboard booked! Go see it.', 'good'); ctx.refreshBillboards(); form = { text: '', theme: 'prairie', image: null, err: '', busy: false }; detail();
    }
  });
  body.addEventListener('change', async (e) => {
    if (e.target.id !== 'adimg' || !e.target.files?.[0]) return; form.busy = true; form.err = '';
    try { form.image = await toJpeg(e.target.files[0]); } catch (err) { form.err = err.message; }
    form.busy = false; detail();
  });
  body.addEventListener('input', (e) => { if (e.target.id === 'adtext') { form.text = e.target.value; body.querySelector('#cnt').textContent = form.text.length; previewDraw(); } });
  sel ? detail() : list();
  return { update(topic) { if (document.activeElement?.id === 'adtext' || form.busy) return; sel ? detail() : list(); }, destroy() { clearInterval(tick); } };
});


/* ================= SOCIAL (friends by @username — NPC residents) ================= */
const socialApp = app('social', 'Social', (body, ctx, phone) => {
  const { store } = ctx; let tab = SOC.friendIds(store.state).length ? 'friends' : 'find', sel = null, q = '', msg = '';   // no friends yet: open on your neighbours, not an empty list
  const bar = (v) => `<div class="progress thin"><i style="width:${Math.round(v)}%"></i></div>`;
  const resAv = (r, big) => `<div class="avatar ${big ? 'big' : ''}" style="background:${r.color}">${r.emoji}</div>`;
  const list = () => {
    const s = store.state, ids = SOC.friendIds(s);
    body.innerHTML = `${nav('Social')}<div class="seg"><button class="${tab === 'friends' ? 'on' : ''}" data-tab="friends">Friends ${ids.length}</button><button class="${tab === 'find' ? 'on' : ''}" data-tab="find">Neighbours</button></div><div class="scroll">${tab === 'friends'
      ? (ids.length ? `<div class="list">${ids.map((id) => { const r = RES_BY_ID[id], f = s.friends[id]; return `<button class="row" data-f="${id}">${resAv(r)}<div class="grow"><b>${esc(r.name)} ${s.partner === id ? '💛' : ''}</b><p>${esc(r.handle)} · ${SOC.relName(f.level)}</p>${bar(f.level)}</div></button>`; }).join('')}</div>` : '<p class="empty big">No friends yet.<br>Search an @username in “Find”.</p>')
      : `<div class="form"><label>Search by @username or name<input id="soq" value="${esc(q)}" placeholder="@tobi.rgn" autocomplete="off"></label><p class="err">${esc(msg)}</p></div><div class="list">${(q ? SOC.searchResidents(q) : RESIDENTS).filter((r) => !s.friends[r.id]).map((r) => `<div class="row">${resAv(r)}<div class="grow"><b>${esc(r.name)}</b><p>${esc(r.handle)} · ${esc(r.job)}</p></div><button class="btn small primary" data-add="${r.id}">Add</button></div>`).join('') || '<p class="empty">No matches</p>'}</div>
        <p class="fine pad">Everyone here is an <b>NPC resident</b>. Friends with real players (by @username) arrive with the multiplayer server.</p>`}</div>`;
  };
  const detail = () => {
    const s = store.state, r = RES_BY_ID[sel], f = s.friends[sel]; if (!f) { sel = null; return list(); }
    const dating = s.partner === sel;
    body.innerHTML = `${nav('Friend', { back: true })}<div class="scroll center-col">${resAv(r, true)}<h1>${esc(r.name)} ${dating ? '💛' : ''}</h1><p class="muted">${esc(r.handle)} · NPC resident</p><p class="bio">${esc(r.bio)}</p>
      <div class="card wide0"><small>${esc(r.job)} · ${SOC.relName(f.level)}${dating ? ' · Dating' : ''}</small>${bar(f.level)}<small>${Math.round(f.level)}/100 · Likes ${r.likes.map((l) => FOOD[l]?.icon ?? '').join(' ')}</small></div>
      <div class="actions3"><button data-do="msg">${ICON.messages}<span>message</span></button><button data-do="call">${ICON.phone}<span>call</span></button></div>
      <h4 class="sec">Hang out</h4><div class="list wide0">${Object.entries(SOC.HANGOUTS).filter(([, h]) => !h.datingOnly || dating).map(([k, h]) => { const bad = SOC.hangoutBlocked(store, sel, k); return `<button class="row" data-h="${k}" ${bad ? 'data-bad="' + esc(bad) + '"' : ''}><div class="avatar sm emoji">${h.icon}</div><div class="grow"><b>${h.label}</b><p>${h.cost ? fmtMoney(h.cost) : 'Free'} · +${h.rel} friendship</p></div></button>`; }).join('')}</div>
      <h4 class="sec">Gift</h4><div class="list wide0">${Object.entries(s.inventory).length ? Object.entries(s.inventory).map(([id, n]) => `<button class="row" data-g="${id}"><div class="avatar sm emoji">${FOOD[id].icon}</div><div class="grow"><b>${FOOD[id].name} ×${n}</b><p>${r.likes.includes(id) ? '❤️ Their favourite!' : 'A nice gesture'}</p></div></button>`).join('') : '<p class="empty">Buy something at the Market to give as a gift</p>'}</div>
      ${dating ? (() => { const st = SOC.loveStage(s), nx = SOC.nextLoveStep(s), L = nx ? SOC.LOVE_STEP[nx] : null; return `<div class="card wide0"><small>Together · ${({ dating: 'Dating 💛', living: 'Living together 🏠', engaged: 'Engaged 💍', married: 'Married 💒' })[st]}</small>${L ? `<p>${L.icon} Next: ${esc(L.label)} · needs ${L.level}/100${L.cost ? ` · ${fmtMoney(L.cost)}` : ''}</p>` : '<p>Happily ever after. 💛</p>'}</div>`; })() : ''}
      <div class="mc-btns wide0">${dating ? `${SOC.nextLoveStep(s) ? `<button class="btn primary" data-do="step">${SOC.LOVE_STEP[SOC.nextLoveStep(s)].icon} ${esc(SOC.LOVE_STEP[SOC.nextLoveStep(s)].label)}</button>` : ''}<button class="btn danger" data-do="breakup">Break up</button>` : r.datable ? '<button class="btn primary" data-do="ask">💛 Ask on a date</button>' : ''}</div>
      <p class="err">${esc(msg)}</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; msg = ''; list(); return; }
    const f = e.target.closest('[data-f]'); if (f) { sel = f.dataset.f; msg = ''; detail(); return; }
    const ad = e.target.closest('[data-add]'); if (ad) { const r = SOC.addFriend(store, ad.dataset.add); if (r.ok) { ctx.audio?.blip('ok'); ctx.toast(`Added ${r.res.name}`, 'good'); } else ctx.toast(r.error, 'warn'); return; }
    if (e.target.closest('[data-act="back"]')) { sel = null; list(); return; }
    const h = e.target.closest('[data-h]'); if (h) { const r = SOC.hangout(store, sel, h.dataset.h); if (r.ok) { ctx.audio?.blip('ok'); ctx.toast(`${r.say} (+friendship)`, 'good'); } else { ctx.audio?.blip('error'); msg = r.error; ctx.toast(r.error, 'warn'); } detail(); return; }
    const g = e.target.closest('[data-g]'); if (g) { const r = SOC.gift(store, sel, g.dataset.g); if (r.ok) { ctx.audio?.blip('ok'); ctx.toast(r.loved ? '❤️ They loved it!' : 'They appreciated it.', 'good'); } else { msg = r.error; ctx.toast(r.error, 'warn'); } detail(); return; }
    const d = e.target.closest('[data-do]')?.dataset.do;
    if (d === 'msg') phone.openApp('messages'); if (d === 'call') phone.startCall(sel);
    if (d === 'ask') { const r = SOC.askOut(store, sel); msg = r.ok ? '' : r.error; if (r.ok) { ctx.audio?.blip('ok'); ctx.toast('💛 You are now dating!', 'good'); } detail(); }
    if (d === 'breakup') { SOC.breakUp(store, sel); detail(); }
    if (d === 'step') { const r = SOC.loveStep(store, sel); msg = r.ok ? '' : r.error; if (r.ok) { ctx.audio?.chime?.('fanfare'); ctx.fx?.juice?.confetti?.(r.step === 'married' ? 140 : 70); ctx.toast(r.step === 'living' ? '🏠 You moved in together!' : r.step === 'engaged' ? '💍 You are engaged!' : `💒 Just married!${r.gifts ? ` Friends gave ${fmtMoney(r.gifts)} in gifts.` : ''}`, 'good'); } else ctx.toast(r.error, 'warn'); detail(); }
  });
  body.addEventListener('input', (e) => { if (e.target.id === 'soq') { q = e.target.value; const pos = e.target.selectionStart; list(); const el = body.querySelector('#soq'); el.focus(); el.setSelectionRange(pos, pos); } });
  list();
  return { update(topic) { if (document.activeElement?.id === 'soq') return; sel ? detail() : list(); } };
});

/* ================= TOWN HALL (fictional mayoral election) ================= */
const townhallApp = app('townhall', 'Town Hall', (body, ctx) => {
  const { store } = ctx; let msg = '';
  const left = (ms) => { const h = ms / 3.6e6; return h >= 24 ? `${Math.floor(h / 24)}d ${Math.floor(h % 24)}h` : `${Math.max(0, Math.floor(h))}h ${Math.floor((h % 1) * 60)}m`; };
  const render = () => {
    POL.tallyIfDue(store); const s = store.state, p = POL.ensurePolitics(store), now = store.now(), slate = POL.slateFor(p.term), poll = POL.simulate(p.term, p.vote, p.points), mayor = CANDIDATE_BY_ID[p.mayor.id], pol = POLICIES[p.mayor.policy];
    const share = (id) => Math.round(poll.find((x) => x.id === id).share * 100);
    body.innerHTML = `${nav('Town Hall')}<div class="scroll"><div class="card hero gold"><small>CURRENT MAYOR</small><div class="hi">${mayor.emoji}</div><h3>${esc(mayor.name)}</h3><p>${esc(mayor.party)} · ${pol.icon} ${esc(pol.name)}</p><b class="effect">${esc(pol.effect)}</b></div>
      <h4 class="sec">Election · term ${p.term} · ${left(POL.timeLeft(p, now))} left</h4>
      <div class="list">${slate.map((c) => { const pc = POLICIES[c.policy], mine = p.vote === c.id; return `<div class="row cand ${mine ? 'mine' : ''}"><div class="avatar" style="background:#2a3a5e">${c.emoji}</div><div class="grow"><b>${esc(c.name)}</b><p>${esc(c.party)} · “${esc(c.slogan)}”</p><p class="pol">${pc.icon} ${esc(pc.effect)}</p><div class="progress thin"><i style="width:${share(c.id)}%"></i></div></div><div class="col"><b>${share(c.id)}%</b>${p.vote ? (mine ? '<small class="green">Your vote</small>' : '') : `<button class="btn small primary" data-vote="${c.id}">Vote</button>`}</div></div>`; }).join('')}</div>
      ${p.vote ? `<div class="card"><b>Back your candidate</b><p>Campaign strength: ${p.points.toFixed(1)} / ${POL.MAX_CAMPAIGN_POINTS}</p><div class="progress"><i style="width:${(p.points / POL.MAX_CAMPAIGN_POINTS) * 100}%"></i></div><div class="mc-btns"><button class="btn" data-don="1000">Donate $10</button><button class="btn" data-don="5000">Donate $50</button></div><small>Or hand out flyers at City Hall for free. Results are simulated when the term ends.</small></div>` : '<p class="fine pad">Cast one vote per term. Winners enact a policy that changes real prices and pay in the game.</p>'}
      <p class="err">${esc(msg)}</p>
      ${p.history.length ? `<h4 class="sec">Past results</h4><div class="list">${p.history.map((h) => { const w = CANDIDATE_BY_ID[h.winner]; return `<div class="row"><div class="avatar sm emoji">${w.emoji}</div><div class="grow"><b>Term ${h.term}: ${esc(w.name)}</b><p>${h.shares.map((x) => `${CANDIDATE_BY_ID[x.id].name.split(' ').pop()} ${Math.round(x.share * 100)}%`).join(' · ')}</p></div>${h.youVoted === h.winner ? '<small class="green">Your pick</small>' : ''}</div>`; }).join('')}</div>` : ''}
      <p class="fine pad">The election, candidates, parties and slogans are entirely fictional and unrelated to real politics.</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const v = e.target.closest('[data-vote]'); if (v) { const c = CANDIDATE_BY_ID[v.dataset.vote]; ctx.confirm(`Vote for ${c.name}?`, `${c.party} — ${POLICIES[c.policy].effect}. You can only vote once per term and cannot change it.`, 'Cast my vote', () => { const r = POL.vote(store, v.dataset.vote); msg = r.ok ? '' : r.error; if (r.ok) { ctx.audio?.blip('ok'); ctx.toast('🗳️ Vote cast!', 'good'); } render(); }); return; }
    const d = e.target.closest('[data-don]'); if (d) { const r = POL.donate(store, +d.dataset.don); msg = r.ok ? '' : r.error; if (r.ok) ctx.audio?.blip('cash'); render(); }
  });
  render(); return { update() { render(); } };
});

/* ================= TRIPS (intercity travel) ================= */
const tripsApp = app('trips', 'Travel', (body, ctx) => {
  const { store } = ctx;
  const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m} min`);
  const render = () => {
    const s = store.state, trips = s.trips || [], sou = s.souvenirs || [];
    body.innerHTML = `${nav('Travel')}<div class="scroll"><p class="fine pad">Leave Regina for a short trip: it costs a fare and energy, gives you a scenario, and a souvenir poster for your home the first time.</p>
      ${DESTINATIONS.map((d) => `<div class="card dest"><div class="jt"><div class="avatar" style="background:#1d3b5e">${d.emoji}</div><div><h3>${d.name}</h3><small>${sou.includes(d.id) ? '🎁 Visited' : 'New!'}</small></div></div><p>${esc(d.blurb)}</p><div class="mc-btns">${Object.entries(d.modes).map(([mode, m]) => { const bad = tripBlocked(store, d.id, mode); return `<button class="btn ${bad ? '' : 'primary'}" data-go="${d.id}|${mode}" ${bad ? 'data-bad="' + esc(bad) + '"' : ''}>${mode === 'flight' ? '✈️ Fly' : '🚌 Coach'} · ${fmtMoney(m.fare)} · ${dur(m.mins)}</button>`; }).join('')}</div></div>`).join('')}
      ${trips.length ? `<h4 class="sec">Trip log</h4><div class="list">${trips.slice(0, 8).map((t) => `<div class="row"><div class="avatar sm emoji">${DESTINATION_BY_ID[t.dest].emoji}</div><div class="grow"><b>${DESTINATION_BY_ID[t.dest].name}</b><p>${t.mode === 'flight' ? 'Flight' : 'Coach'} · ${fmtMoney(t.fare)}</p></div></div>`).join('')}</div>` : ''}</div>`;
  };
  body.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]'); if (!g) return; const [d, m] = g.dataset.go.split('|');
    if (g.dataset.bad) { ctx.toast(g.dataset.bad, 'warn'); ctx.audio?.blip('error'); return; }
    ctx.startTrip(d, m);
  });
  render(); return { update() { render(); } };
});

/* ================= RADIO ================= */
const radioApp = app('radio', 'Radio', (body, ctx) => {
  const radio = ctx.radio;
  const render = () => {
    const cur = radio.station, st = STATIONS.find((s) => s.id === cur);
    body.innerHTML = `${nav('Radio')}<div class="scroll"><div class="card radio-now ${cur ? 'on' : ''}"><div class="eq">${'<i></i>'.repeat(6)}</div><small>${cur ? `${st.freq} FM · ${esc(st.name)}` : 'Off'}</small><h3>${cur ? esc(radio.nowTitle || '…') : 'Pick a station'}</h3>${cur ? '<button class="btn" data-stop>⏹ Turn off</button>' : ''}</div>
      <label class="slider">${ICON.volume}<input type="range" id="rvol" min="0" max="1" step="0.05" value="${radio.volume}" aria-label="Radio volume"></label>
      <div class="list">${STATIONS.map((s) => `<button class="row ${cur === s.id ? 'curr' : ''}" data-st="${s.id}"><div class="avatar sm emoji">${s.emoji}</div><div class="grow"><b>${esc(s.name)} · ${s.freq}</b><p>${esc(s.genre)} — ${esc(s.blurb)}</p></div><small>${cur === s.id ? '▶' : ''}</small></button>`).join('')}</div>
      <p class="fine pad">Music is generated live in your browser. Listening raises your Fun. Playing needs sound on your device; the volume follows your phone volume.${radio.speechOk ? '' : ' (Spoken news is not supported in this browser.)'}</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const s = e.target.closest('[data-st]'); if (s) { radio.play(s.dataset.st); render(); return; }
    if (e.target.closest('[data-stop]')) { radio.stop(); render(); }
  });
  body.addEventListener('input', (e) => { if (e.target.id === 'rvol') radio.setVolume(+e.target.value); });
  const prev = radio.onChange; radio.onChange = () => { prev?.(); if (document.activeElement?.id !== 'rvol') render(); };
  render(); return { update() {}, destroy() { radio.onChange = prev; } };
});

/* ================= HOMES (move up: Studio -> One-bedroom -> Bungalow) ================= */
const homesApp = app('homes', 'Homes', (body, ctx) => {
  const { store } = ctx;
  const cardHtml = (c) => {
    const why = c.canMove && !c.canAfford ? `<p class="hm-why" id="hm-why-${c.id}">${esc(c.reason)}</p>` : '';
    return `<article class="card hm-card${c.current ? ' current' : ''}${c.owned && !c.current ? ' owned' : ''}" data-tier="${c.id}"${c.current ? ' aria-current="true"' : ''}>
      <div class="hm-head">${planSvg(c.id)}<div class="grow"><h3>${esc(c.name)}</h3><small>${esc(c.title).split(' · ').join('<br>')}</small><div class="hm-meta">${esc(c.roomsLabel)} · ${esc(c.areaLabel)}</div></div>${c.badge ? `<span class="hm-badge ${c.current ? 'cur' : 'own'}">${c.badge}</span>` : ''}</div>
      <p>${esc(c.blurb)}</p><div class="chips">${c.roomNames.map((n) => `<span>${esc(n)}</span>`).join('')}</div>
      ${c.canMove ? `<div class="hm-foot"><div class="grow"><b class="hm-price">${fmtMoney(c.price)}</b><small>${esc(c.planLabel)}</small></div><button class="btn primary" data-move="${c.id}"${c.canAfford ? '' : ` disabled aria-describedby="hm-why-${c.id}"`}>Move in</button></div>${why}` : ''}
    </article>`;
  };
  const render = () => {
    const s = store.state, cards = homeCards(s, fmtMoney), here = cards.find((c) => c.current);
    body.innerHTML = `${nav('Homes')}<div class="scroll"><p class="fine pad hm-here">You live at <b>${esc(here?.title ?? '')}</b>. Balance ${fmtMoney(s.bank.balance)}.</p>
      ${cards.map(cardHtml).join('')}
      <p class="fine pad">Moving keeps everything you own. Pieces that fit in the new place stay where they are; the rest wait in storage. There is no rent yet.</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-move]'); if (!b || b.disabled) return;
    const c = homeCards(store.state, fmtMoney).find((x) => x.id === b.dataset.move); if (!c?.canMove) return;
    if (!c.canAfford) { ctx.toast(c.reason, 'warn'); ctx.audio?.blip('error'); return; }
    if (typeof ctx.moveHome !== 'function' || typeof ctx.confirm !== 'function') { ctx.toast('Moving is not available right now.', 'warn'); return; }
    const m = moveConfirm(c, fmtMoney);
    ctx.confirm(m.title, m.text, m.yes, () => ctx.moveHome?.(c.id));
  });
  render();
  // Homes only changes when the house or the money does; the other topics (needs ticks, weather, ...) must not redraw it. No topic = the phone opened or a deferred redraw.
  return { update(topic) { if (topic === undefined || topic === 'deferred' || topic === 'home' || topic === 'bank') render(); } };
});

/* ================= ODD JOBS: side hustles that turn earning into play (docs/AMAZING.md section 5; rules in core/gigs.js) ================= */
const gigsApp = app('gigs', 'Odd Jobs', (body, ctx) => {
  const render = () => {
    const s = ctx.store.state, c = ctx.gigConditions(), now = Date.now(), board = GIGS.gigBoard(s, c, now), g = GIGS.sanitizeGigs(s.gigs), a = g.active, today = g.day === dayKey(now) ? g.done.length : 0;
    let inner = '';
    if (a) {
      const st = a.steps[a.step];
      inner += `<div class="card gig-on"><small>On the job</small><h3>${a.icon} ${esc(a.title)}</h3><p>${st ? esc(st.label) : 'All done: collect your pay!'}</p><div class="progress"><i style="width:${(a.step / a.steps.length) * 100}%"></i></div>
        <small>Step ${Math.min(a.step + 1, a.steps.length)} of ${a.steps.length} · ${a.kind === 'busk' ? 'the crowd decides the pay' : fmtMoney(a.pay)}</small><div class="mc-btns"><button class="btn primary" data-act="show">Show me where</button><button class="btn" data-act="drop">Drop it</button></div></div>`;
    }
    if (canHaveLodger(s)) { const l = sanitizeLodger(s.lodger); inner += `<div class="card"><b>🏡 Rent out the den</b><p>${l.on ? `${esc(LODGER_NAME)} lives in your den: +${fmtMoney(LODGER_PAY)} on each day you play.` : `Take in a lodger (an NPC) for +${fmtMoney(LODGER_PAY)} on each day you play.`}</p><button class="btn ${l.on ? '' : 'primary'} wide" data-act="lodger">${l.on ? 'Ask them to move out' : 'Take in a lodger'}</button></div>`; }
    const note = c.snow ? '❄️ Snow on the ground: neighbours need their walks shovelled.' : c.season === 'autumn' ? '🍂 Leaf season on the elms.' : c.season === 'spring' || c.season === 'summer' ? '🌷 Planters need watering.' : '';
    inner += `<p class="fine pad">${note} ${today}/${GIGS.GIG_DAILY_CAP} done today · a new board every day at midnight, Regina time.</p>`;
    inner += board.map((x) => `<div class="card gig ${x.done ? 'done' : ''}"><div class="jt"><div class="avatar" style="background:linear-gradient(145deg,#ffd257,#e08a00)">${x.icon}</div><div><h3>${esc(x.title)}</h3><small>${x.kind === 'busk' ? 'P$5 to P$40, by the crowd' : fmtMoney(x.pay)} · about ${x.mins} min</small></div></div><p>${esc(x.blurb)}</p>
      <button class="btn primary wide" data-take="${esc(x.id)}" ${x.done || a ? 'disabled' : ''}>${x.done ? 'Done today ✓' : a ? 'Finish your current job first' : 'Take it'}</button></div>`).join('');
    inner += `<p class="fine pad">Earned from odd jobs: ${fmtMoney(g.earned)} over ${g.total} job${g.total === 1 ? '' : 's'}. Odd jobs never expire mid-day and skipping a day costs you nothing.</p>`;
    body.innerHTML = `${nav('Odd Jobs')}<div class="scroll">${inner}</div>`;
  };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-take]'); if (t) { ctx.gigTake(t.dataset.take); render(); return; }
    const act = e.target.closest('[data-act]')?.dataset.act; if (act === 'drop') { ctx.gigDrop(); render(); } else if (act === 'show') ctx.gigShow();
    else if (act === 'lodger') { const on = !sanitizeLodger(ctx.store.state.lodger).on, r = setLodger(ctx.store, on); ctx.toast(r.ok ? (on ? 'Robin moves into the den. Rent arrives each day you play.' : 'Robin moves out. The den is yours again.') : r.error, r.ok ? 'good' : 'warn'); render(); }
  });
  render();
  return { update() { render(); } };
});

/* ================= ERRANDS: order food, groceries and help around the house (rules in core/errands.js) ================= */
const errandsApp = app('errands', 'Errands', (body, ctx) => {
  const { store } = ctx; let tab = 'food', shop = null, cart = {};
  const qty = (id) => cart[id] || 0;
  const stepper = (id) => `<span class="er-step"><button class="btn small" data-dec="${id}" ${qty(id) ? '' : 'disabled'} aria-label="Remove one">−</button><b>${qty(id)}</b><button class="btn small" data-inc="${id}" aria-label="Add one">+</button></span>`;
  const itemRow = (id, price) => { const f = FOOD[id]; return `<div class="row"><div class="avatar sm emoji">${f.icon}</div><div class="grow"><b>${esc(f.name)}</b><p>${fmtMoney(price)} · +${f.hunger} hunger${f.energy > 9 ? ` · +${f.energy} energy` : ''}</p></div>${stepper(id)}</div>`; };
  const checkout = (q) => q.error ? '' : `<div class="card er-cart"><div class="er-line"><span>Items (${q.count})</span><b>${fmtMoney(q.sub)}</b></div><div class="er-line"><span>Delivery</span><b>${fmtMoney(q.fee)}</b></div><div class="er-line tot"><span>Total</span><b>${fmtMoney(q.total)}</b></div>
    <button class="btn primary wide" data-act="pay" ${q.total > store.state.bank.balance ? 'disabled' : ''}>${q.total > store.state.bank.balance ? 'Not enough money' : `Place order · ${fmtMoney(q.total)}`}</button></div>`;
  const ordersHtml = () => {
    const now = Date.now(), act = ERR.activeOrders(store.state), past = ERR.pastOrders(store.state);
    const card = (o) => { const st = ERR.orderStage(o, now); return `<div class="card er-order"><div class="jt"><div class="avatar emoji">${o.icon}</div><div><h3>${esc(o.from)}</h3><small>${fmtMoney(o.total)}${o.items ? ' · ' + Object.entries(o.items).map(([id, q]) => `${FOOD[id].icon}${q > 1 ? '×' + q : ''}`).join(' ') : ''}</small></div></div>
      <div class="er-stages">${(o.kind === 'service' ? ['Booked', 'On it', 'Done'] : ['Ordered', o.kind === 'food' ? 'Cooking' : 'Packing', 'On the way']).map((l, i) => `<span class="${st.p >= i / 2 - 0.001 ? 'on' : ''}">${l}</span>`).join('')}</div>
      <div class="progress"><i style="width:${Math.round(st.p * 100)}%"></i></div><small>${esc(st.label)}</small></div>`; };
    return (act.length ? act.map(card).join('') : '<p class="empty">Nothing on the way. Hungry? Order from the Food tab.</p>')
      + (past.length ? `<h4 class="sec">Recent</h4><div class="list">${past.map((o) => `<div class="row"><div class="avatar sm emoji">${o.icon}</div><div class="grow"><b>${esc(o.from)}</b><p>${o.kind === 'service' ? 'Done' : 'Delivered'} · ${fmtMoney(o.total)}</p></div><small>${timeAgo(o.due, Date.now())}</small></div>`).join('')}</div>` : '');
  };
  const render = () => {
    const s = store.state, n = ERR.activeOrders(s).length;
    if (shop) {
      const r = RESTAURANT_BY_ID[shop];
      body.innerHTML = `${nav(esc(r.name), { back: true })}<div class="scroll"><div class="er-hero" style="background:linear-gradient(145deg,${r.color},#1b1f27)"><span>${r.icon}</span><div><b>${esc(r.name)}</b><small>${esc(r.tag)} · delivers in about 2 min</small></div></div>
        <div class="list">${r.menu.map((id) => itemRow(id, FOOD[id].price)).join('')}</div>${checkout(ERR.foodQuote(shop, cart))}<p class="fine pad">Your meal goes in your bag when it arrives. Up to ${MAX_ITEMS} items per order.</p></div>`;
      return;
    }
    const tabs = [['food', 'Food'], ['groceries', 'Groceries'], ['services', 'Services'], ['orders', `Orders${n ? `<i class="er-n">${n}</i>` : ''}`]];
    let inner = '';
    if (tab === 'food') inner = `<div class="er-grid">${RESTAURANTS.map((r) => `<button class="er-shop" data-shop="${r.id}" style="--c:${r.color}"><span>${r.icon}</span><b>${esc(r.name)}</b><small>${esc(r.tag)}</small></button>`).join('')}</div><p class="fine pad">All restaurants are fictional. Prices in Prairie Dollars.</p>`;
    else if (tab === 'groceries') inner = `<div class="list">${MARKET_STOCK.map((id) => itemRow(id, G_price(id))).join('')}</div>${checkout(ERR.groceryQuote(store, cart))}<p class="fine pad">From Prairie Corner Market at shelf prices, delivered to your door.</p>`;
    else if (tab === 'services') {
      const busy = new Set(ERR.activeOrders(s).map((o) => o.service));
      inner = SERVICES.map((sv) => `<div class="card"><div class="jt"><div class="avatar emoji">${sv.icon}</div><div><h3>${esc(sv.name)}</h3><small>${fmtMoney(sv.price)} · ${Object.entries(sv.fx).map(([k, v]) => `+${v} ${k}`).join(' · ')}${sv.skill ? ` · +${sv.skill[0]}` : ''}</small></div></div><p>${esc(sv.blurb)}</p>
        <button class="btn primary wide" data-book="${sv.id}" ${busy.has(sv.id) || sv.price > s.bank.balance ? 'disabled' : ''}>${busy.has(sv.id) ? 'Booked ✓' : sv.price > s.bank.balance ? 'Not enough money' : `Book · ${fmtMoney(sv.price)}`}</button></div>`).join('')
        + `<h4 class="sec">Coming soon</h4><div class="er-grid">${ERRANDS_SOON.map((x) => `<div class="er-shop soon"><span>${x.icon}</span><b>${esc(x.name)}</b><small>${esc(x.blurb)}</small><em>Coming soon</em></div>`).join('')}</div>`;
    } else inner = ordersHtml();
    body.innerHTML = `${nav('Errands')}<div class="seg">${tabs.map(([id, l]) => `<button class="${tab === id ? 'on' : ''}" data-tab="${id}">${l}</button>`).join('')}</div><div class="scroll">${inner}</div>`;
  };
  const G_price = (id) => ctx.G.priceFor(store, id);
  const result = (r, okText) => { if (r.ok) { ctx.audio?.chime?.('gain'); ctx.toast(okText, 'good'); cart = {}; shop = null; tab = 'orders'; } else { ctx.audio?.blip('error'); ctx.toast(r.error, 'warn'); } render(); };
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { if (tab !== t.dataset.tab) cart = {}; tab = t.dataset.tab; render(); return; }
    if (e.target.closest('[data-act="back"]')) { shop = null; cart = {}; render(); return; }
    const sh = e.target.closest('[data-shop]'); if (sh) { shop = sh.dataset.shop; cart = {}; render(); return; }
    const inc = e.target.closest('[data-inc]'); if (inc) { const id = inc.dataset.inc, total = Object.values(cart).reduce((a, b) => a + b, 0); if (total < MAX_ITEMS) cart[id] = qty(id) + 1; render(); return; }
    const dec = e.target.closest('[data-dec]'); if (dec) { const id = dec.dataset.dec; cart[id] = Math.max(0, qty(id) - 1); render(); return; }
    if (e.target.closest('[data-act="pay"]')) {
      if (shop) result(ERR.orderFood(store, shop, cart), `Order placed with ${RESTAURANT_BY_ID[shop].name}. On its way!`);
      else result(ERR.orderGroceries(store, cart), 'Groceries ordered. On their way!');
      return;
    }
    const bk = e.target.closest('[data-book]'); if (bk) { const sv = SERVICES.find((x) => x.id === bk.dataset.book); result(ERR.bookService(store, sv.id), `${sv.name} booked.`); }
  });
  render();
  return { update(topic) { if (topic === undefined || topic === 'deferred' || topic === 'errands' || topic === 'bank' || topic === 'needs' || tab === 'orders') render(); } };
});

/* ================= SUPPORTERS: the mural, Support and Advertise (real money lives outside the game: docs/AMAZING.md R1, R2) ================= */
/* ================= PETS (Prairie Paws shelter) ================= */
const petsApp = app('pets', 'Pets', (body, ctx) => {
  const { store } = ctx; let kind = 'dog', color = 0, name = '';
  const bar = (label, v) => `<label><span>${label}</span><b>${Math.round(v)}%</b></label><div class="progress thin"><i style="width:${Math.round(v)}%"></i></div>`;
  const render = () => {
    const s = store.state, p = PET.petOf(s);
    if (p) {
      const k = PET.PET_KINDS[p.kind], mood = PET.petMood(p);
      body.innerHTML = `${nav('Pets')}<div class="scroll"><div class="pet-hero" style="background:linear-gradient(145deg,${k.colors[p.color]},#3a2a1e)"><span class="pf">${k.icon}</span><div><h3>${esc(p.name)}</h3><small>${k.name} · ${mood}${mood === 'Happy' ? ' 💛' : ''}</small></div></div>
        <div class="card"><div class="pet-bars">${bar('🍖 Fed', p.fed)}${bar('💛 Love', p.love)}</div><small>🥫 ${p.food} meal${p.food === 1 ? '' : 's'} of pet food left · ${esc(p.name)} waits for you at home.</small></div>
        <div class="mc-btns"><button class="btn primary" data-pet="feed">🍖 Feed</button><button class="btn primary" data-pet="play">🎾 Play</button></div>
        <div class="card"><b>Pet food</b><p>A bag of kibble: ${PET.PET_FOOD.meals} meals for ${fmtMoney(PET.PET_FOOD.price)}.</p><button class="btn wide" data-pet="food" ${s.bank.balance < PET.PET_FOOD.price ? 'disabled' : ''}>Buy a bag · ${fmtMoney(PET.PET_FOOD.price)}</button></div>
        <p class="fine pad">A happy pet lifts your mood while you are home. Pets never run away: a hungry one just looks at you very sadly.</p></div>`;
      return;
    }
    const k = PET.PET_KINDS[kind];
    body.innerHTML = `${nav('Prairie Paws')}<div class="scroll"><div class="pet-hero"><span class="pf">🐾</span><div><h3>Adopt a friend</h3><small>Prairie Paws animal shelter</small></div></div>
      <div class="seg">${Object.values(PET.PET_KINDS).map((x) => `<button class="${kind === x.id ? 'on' : ''}" data-kind="${x.id}">${x.icon} ${x.name}</button>`).join('')}</div>
      <div class="card"><h3>${k.icon} ${k.name}</h3><p>${esc(k.blurb)}</p><small>Coat</small><div class="coat">${k.colors.map((c, i) => `<button class="${color === i ? 'on' : ''}" style="background:${c}" data-coat="${i}" aria-label="Coat ${i + 1}"></button>`).join('')}</div>
        <div class="form"><label>Name<input id="petname" maxlength="${PET.NAME_MAX}" value="${esc(name)}" placeholder="${kind === 'dog' ? 'Biscuit' : 'Mittens'}" autocomplete="off"></label></div>
        <button class="btn primary wide" data-pet="adopt" ${s.bank.balance < k.fee ? 'disabled' : ''}>${s.bank.balance < k.fee ? `Adoption fee ${fmtMoney(k.fee)}` : `Adopt · ${fmtMoney(k.fee)}`}</button></div>
      <p class="fine pad">The fee covers shots and a starter bag of food. Your pet lives at home and follows you around.</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const kd = e.target.closest('[data-kind]'); if (kd) { kind = kd.dataset.kind; color = 0; render(); return; }
    const co = e.target.closest('[data-coat]'); if (co) { color = +co.dataset.coat; render(); return; }
    const a = e.target.closest('[data-pet]')?.dataset.pet; if (!a) return;
    const r = a === 'adopt' ? PET.adopt(store, kind, name || (kind === 'dog' ? 'Biscuit' : 'Mittens'), color) : a === 'feed' ? PET.feedPet(store) : a === 'play' ? PET.playWithPet(store) : PET.buyPetFood(store);
    if (r.ok) { ctx.audio?.chime?.('gain'); ctx.toast(a === 'adopt' ? `${PET.PET_KINDS[kind].icon} Welcome home, ${r.pet.name}!` : a === 'feed' ? 'Nom nom nom 🍖' : a === 'play' ? 'So much fun! 🎾' : 'Kibble stocked 🥫', 'good'); ctx.onPet?.(); }
    else { ctx.audio?.blip('error'); ctx.toast(r.error, 'warn'); }
    render();
  });
  body.addEventListener('input', (e) => { if (e.target.id === 'petname') name = e.target.value; });
  render();
  return { update(topic) { if (document.activeElement?.id === 'petname') return; if (topic === 'pet' || topic === 'bank' || topic === undefined) render(); } };
});

/* ================= AUTOS (Prairie Motors) ================= */
const autosApp = app('autos', 'Autos', (body, ctx) => {
  const { store } = ctx; let color = 0;
  const swatches = (on) => `<div class="coat">${CAR.CAR_COLORS.map((c, i) => `<button class="${on === i ? 'on' : ''}" style="background:${c}" data-col="${i}" aria-label="Colour ${i + 1}"></button>`).join('')}</div>`;
  const render = () => {
    const s = store.state, c = CAR.carOf(s);
    if (c) {
      const m = CAR.CARS[c.model];
      body.innerHTML = `${nav('My car')}<div class="scroll"><div class="car-hero" style="background:linear-gradient(145deg,${CAR.CAR_COLORS[c.color]},#1b1f27)"><span class="pf">${m.icon}</span><div><h3>${esc(m.name)}</h3><small>Top speed about ${Math.round(m.speed * 3.6)} km/h</small></div></div>
        <div class="card"><b>How to drive</b><p>Outside, press <b>G</b> or tap the <b>🚗 Drive</b> chip to get in. Steer like walking, hold Shift for a burst of speed. Press G again to park and get out.</p></div>
        <div class="card"><b>Repaint</b><small>Free at Prairie Motors.</small>${swatches(c.color)}</div>
        <button class="btn danger wide" data-car="sell">Sell back · ${fmtMoney(Math.floor(m.price * CAR.SELL_BACK))}</button></div>`;
      return;
    }
    body.innerHTML = `${nav('Prairie Motors')}<div class="scroll"><div class="car-hero"><span class="pf">🚗</span><div><h3>Get your own wheels</h3><small>Drive anywhere in Regina, any time</small></div></div>
      <div class="card"><small>Pick a colour</small>${swatches(color)}</div>
      ${Object.values(CAR.CARS).map((m) => `<div class="card"><div class="jt"><div class="avatar emoji">${m.icon}</div><div><h3>${esc(m.name)}</h3><small>${fmtMoney(m.price)} · about ${Math.round(m.speed * 3.6)} km/h</small></div></div><p>${esc(m.blurb)}</p>
        <button class="btn primary wide" data-buy="${m.id}" ${s.bank.balance < m.price ? 'disabled' : ''}>${s.bank.balance < m.price ? `Save up · ${fmtMoney(m.price)}` : `Buy · ${fmtMoney(m.price)}`}</button></div>`).join('')}
      <p class="fine pad">No fuel or insurance to worry about. You can sell your car back any time for half the price.</p></div>`;
  };
  body.addEventListener('click', (e) => {
    const col = e.target.closest('[data-col]'); if (col) { const v = +col.dataset.col; if (CAR.carOf(store.state)) { CAR.repaintCar(store, v); ctx.onCar?.(); } else color = v; render(); return; }
    const b = e.target.closest('[data-buy]'); if (b) { const r = CAR.buyCar(store, b.dataset.buy, color); if (r.ok) { ctx.audio?.chime?.('fanfare'); ctx.fx?.juice?.confetti?.(60); ctx.toast(`${CAR.CARS[b.dataset.buy].icon} It's yours! Go outside and press G to drive.`, 'good'); ctx.onCar?.(); } else ctx.toast(r.error, 'warn'); render(); return; }
    if (e.target.closest('[data-car="sell"]')) { ctx.onCar?.('sell'); const r = CAR.sellCar(store); if (r.ok) ctx.toast(`Sold for ${fmtMoney(r.refund)}`, 'good'); else ctx.toast(r.error, 'warn'); ctx.onCar?.(); render(); }
  });
  render();
  return { update(topic) { if (topic === 'car' || topic === 'bank' || topic === undefined) render(); } };
});

const supportersApp = app('supporters', 'Supporters', (body) => {
  const names = muralNames(), sup = safeUrl(SUPPORT_URL);
  body.innerHTML = `${nav('Supporters')}<div class="scroll">
    <div class="card"><b>🎨 The Supporters' Mural</b><p>The people who help keep Regina Life free have their names on a mural in Victoria Park.</p>${names.length ? `<div class="chips">${names.map((n) => `<span>${esc(n.name)}</span>`).join('')}</div>` : '<small>The mural is waiting for its first names.</small>'}</div>
    <div class="card"><b>💛 Support the game</b><p>Regina Life is free and will stay free. Support never buys anything in the game: it is a thank-you, not a perk.</p>${sup ? `<a class="btn primary wide" href="${esc(sup.href)}" target="_blank" rel="noopener">Support Regina Life</a>` : '<small>Support opens soon.</small>'}</div>
    <div class="card"><b>📢 Own a real Regina business?</b><p>Put it on a billboard in the game, clearly labelled Sponsored, with a link to your site.</p><a class="btn wide" href="./advertise.html" target="_blank" rel="noopener">See prices and preview your ad</a></div>
    <p class="fine pad">Prairie Dollars are fictional. Real money never enters the game.</p></div>`;
  return {};
});

export const APPS = [messages, phoneApp, contactsApp, mapsApp, bankApp, jobsApp, cameraApp, photosApp, weatherApp, calendarApp, inventoryApp, settingsApp, lifeApp, newsApp, adsApp, socialApp, townhallApp, tripsApp, radioApp, homesApp, gigsApp, errandsApp, petsApp, autosApp, supportersApp];
export const APP_BY_ID = Object.fromEntries(APPS.map((a) => [a.id, a]));
