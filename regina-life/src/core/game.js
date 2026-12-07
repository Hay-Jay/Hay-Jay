/** Game-rule operations (shopping, wardrobe, jobs, needs, messaging). Pure over a Store → unit-testable. */
import { FOOD, CLOTHES, ITEM_NAME, ITEM_PRICE, SLOT_KEY } from '../data/catalog.js';
import { JOBS, XP_PER_TASK, MIN_SECONDS_PER_TASK, BONUS_EVERY, BONUS_SHARE } from '../data/jobs.js';
import { CONTACTS, npcReply } from '../data/contacts.js';
import { fmtMoney } from './ledger.js';
import { policyMult, MAX_CAMPAIGN_POINTS, CANVASS_COOLDOWN_MS } from './policy.js';
import { own } from './util.js';
import { homeBonuses } from './home.js';
import { activityMods, skillMult, moodDecayMult, jobXpMult } from './profile.js';

const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
let _id = 0;
const uid = (p) => `${p}_${Date.now().toString(36)}_${(_id++).toString(36)}`;

export function notify(store, { app, title, body, silent = false }) {
  const s = store.state;
  const n = { id: uid('n'), app, title, body, t: store.now() };
  s.notifications.unshift(n);
  if (s.notifications.length > 40) s.notifications.length = 40;
  store.commit(silent ? 'notify-silent' : 'notify');
  return n;
}

/* ---------- shopping ---------- */
/** Catalog price after the mayor's policy (never trusted from the UI). */
export function priceFor(store, itemId) {
  const base = ITEM_PRICE(itemId); if (base == null) return null;
  return Math.round(base * policyMult(store.state, CLOTHES[itemId] ? 'clothing' : 'groceries'));
}
export function buyItem(store, itemId, qty = 1, where = 'Store') {
  const price = priceFor(store, itemId);          // price comes from the catalog, never from the caller
  if (price == null) return { ok: false, error: 'Unknown item' };
  if (!Number.isInteger(qty) || qty < 1 || qty > 20) return { ok: false, error: 'Invalid quantity' };
  const isClothing = !!CLOTHES[itemId];
  if (isClothing && store.state.wardrobe.includes(itemId)) return { ok: false, error: 'Already owned' };
  if (isClothing) qty = 1;
  const r = store.ledger.debit(price * qty, `${where}: ${ITEM_NAME(itemId)}${qty > 1 ? ` ×${qty}` : ''}`, { category: isClothing ? 'clothing' : 'groceries' });
  if (!r.ok) return r;
  if (isClothing) store.state.wardrobe.push(itemId);
  else store.state.inventory[itemId] = (store.state.inventory[itemId] || 0) + qty;
  store.commit('inventory');
  return { ok: true, tx: r.tx };
}

/** Lifetime counters of things you did (s.stats): the First day card, the daily To-Do and the diary read them. Never money, never trusted for pay. */
export function tally(s, key, n = 1) { s.stats = s.stats && typeof s.stats === 'object' ? s.stats : {}; s.stats[key] = Math.min(1e7, (Number.isFinite(s.stats[key]) ? s.stats[key] : 0) + n); }
export function consume(store, itemId) {
  const s = store.state, f = FOOD[itemId];
  if (!f || !(s.inventory[itemId] > 0)) return { ok: false, error: 'You do not have that' };
  s.inventory[itemId]--; if (!s.inventory[itemId]) delete s.inventory[itemId];
  s.needs.hunger = clamp(s.needs.hunger + f.hunger);
  s.needs.energy = clamp(s.needs.energy + f.energy);
  s.needs.mood = clamp(s.needs.mood + (f.mood ?? 3));
  tally(s, 'eaten');
  store.commit('needs');
  return { ok: true, food: f };
}

export function equip(store, itemId) {
  const c = CLOTHES[itemId], s = store.state;
  if (!c) return { ok: false, error: 'Unknown item' };
  if (!s.wardrobe.includes(itemId)) return { ok: false, error: 'You do not own this' };
  s.player.look[SLOT_KEY[c.slot]] = itemId;
  store.commit('look');
  return { ok: true };
}

/* ---------- transfers ---------- */
export function transferTo(store, contactId, cents) {
  const c = canContact(store.state, contactId) ? CONTACTS[contactId] : null;
  if (!c || c.kind !== 'person') return { ok: false, error: 'You can only send money to people you know' };
  const r = store.ledger.debit(cents, `Sent to ${c.name}`, { category: 'transfer' });
  if (r.ok) { receiveMessage(store, contactId, `Got your ${fmtMoney(cents)} — thank you! 💸`, 1500); store.commit('bank'); }
  return r;
}

/* ---------- messaging ---------- */
/** Core contacts are always reachable; resident NPCs only once befriended. */
export const canContact = (s, id) => own(CONTACTS, id) && (!CONTACTS[id].resident || own(s.friends, id));
export function sendMessage(store, contactId, text, { reply = true } = {}) {
  text = String(text || '').trim().slice(0, 300);
  if (!text || !canContact(store.state, contactId)) return false;
  const s = store.state;
  (s.messages[contactId] ||= []).push({ from: 'me', text, t: store.now() });
  store.commit('messages');
  if (reply && !s.phone.airplane && CONTACTS[contactId].kind === 'person') receiveMessage(store, contactId, npcReply(contactId, text, s.friends?.[contactId]?.level ?? 0), 1800 + Math.random() * 1500);
  else if (reply && !s.phone.airplane) receiveMessage(store, contactId, npcReply(contactId, text), 1500);
  return true;
}
export function receiveMessage(store, contactId, text, delayMs = 0) {
  const push = () => {
    const s = store.state;
    if (s.phone.airplane) { (s.pending ||= []).push({ contactId, text }); store.commit('messages'); return; } // delivered when airplane mode ends
    (s.messages[contactId] ||= []).push({ from: contactId, text, t: store.now() });
    s.unread[contactId] = (s.unread[contactId] || 0) + 1;
    notify(store, { app: 'messages', title: CONTACTS[contactId].name, body: text });
  };
  if (delayMs > 0) setTimeout(push, delayMs); else push();
}
/** Deliver messages that arrived while airplane mode was on. */
export function flushPending(store) {
  const s = store.state, q = s.pending || []; s.pending = [];
  for (const m of q) receiveMessage(store, m.contactId, m.text, 0);
}
export const unreadTotal = (s) => Object.values(s.unread).reduce((a, b) => a + b, 0);

/* ---------- jobs ---------- */
export const currentLevel = (job) => JOBS[job.id].levels[job.level];
/** Shift pay for a job level after the mayor's wage policy — the single source for both the UI and the payout. */
export const wageFor = (store, lvl) => Math.round(lvl.wage * policyMult(store.state, 'wages'));

export function applyForJob(store, jobId) {
  const s = store.state, def = JOBS[jobId];
  if (!def) return { ok: false, error: 'Unknown job' };
  if (s.job.active) return { ok: false, error: 'You already have a job. Quit first.' };
  if (s.job.application && s.job.application.status === 'pending') return { ok: false, error: 'You already have a pending application' };
  s.job.application = { id: jobId, at: store.now(), offerAt: store.now() + def.applyDelay * 1000, status: 'pending' };
  receiveMessage(store, def.contact, `Thanks for applying for ${def.title}! We're reviewing your application.`, 800);
  store.commit('jobs');
  return { ok: true };
}
/** Called every second from the game loop. Moves pending applications to offers. */
export function tickJobs(store) {
  const a = store.state.job.application;
  if (a && a.status === 'pending' && store.now() >= a.offerAt) {
    a.status = 'offered';
    const def = JOBS[a.id];
    receiveMessage(store, def.contact, `Good news — we'd like to offer you the ${def.title} role at ${fmtMoney(wageFor(store, def.levels[0]))} per shift. Accept in the Jobs app!`);
    store.commit('jobs');
  }
}
export function acceptOffer(store) {
  const s = store.state, a = s.job.application;
  if (!a || a.status !== 'offered') return { ok: false, error: 'No offer to accept' };
  s.job.active = { id: a.id, level: 0, xp: 0, shifts: 0, since: store.now() };
  s.job.application = null;
  store.commit('jobs');
  return { ok: true };
}
export function declineOffer(store) { store.state.job.application = null; store.commit('jobs'); }
export function quitJob(store) { store.state.job.active = null; store.state.job.shift = null; store.commit('jobs'); return { ok: true }; }

export function startShift(store) {
  const s = store.state, j = s.job.active;
  if (!j) return { ok: false, error: 'You do not have a job' };
  if (s.job.shift) return { ok: false, error: 'Shift already in progress' };
  if (s.needs.energy < 15) return { ok: false, error: 'You are too tired to work. Get some sleep or a coffee.' };
  s.job.shift = { id: j.id, startedAt: store.now(), tasksDone: 0, tasksTotal: currentLevel(j).tasks };
  store.commit('jobs');
  return { ok: true, shift: s.job.shift };
}
export function completeTask(store) {
  const sh = store.state.job.shift;
  if (!sh) return { ok: false };
  if (sh.tasksDone < sh.tasksTotal) sh.tasksDone++;
  store.state.needs.energy = clamp(store.state.needs.energy - 2);
  store.commit('jobs');
  return { ok: true, done: sh.tasksDone, total: sh.tasksTotal };
}
/** Pays out only if every task was done AND the shift lasted long enough. Validated here, not in UI. */
export function finishShift(store) {
  const s = store.state, sh = s.job.shift, j = s.job.active;
  if (!sh || !j) return { ok: false, error: 'No shift in progress' };
  if (sh.tasksDone < sh.tasksTotal) return { ok: false, error: 'Tasks remaining' };
  const elapsed = (store.now() - sh.startedAt) / 1000;
  if (elapsed < sh.tasksTotal * MIN_SECONDS_PER_TASK) return { ok: false, error: 'Shift finished suspiciously fast — payout withheld' };
  const lvl = currentLevel(j), wage = wageFor(store, lvl);
  const pay = store.ledger.credit(wage, `Payroll: ${JOBS[j.id].employer}`, { category: 'income', ref: `shift:${sh.startedAt}` });
  if (!pay.ok) return pay;
  j.xp += Math.round(XP_PER_TASK * sh.tasksTotal * jobXpMult(s)); j.shifts++; tally(s, 'shifts');   // ambitious people get promoted a little sooner
  let bonus = 0;
  if (j.shifts % BONUS_EVERY === 0) { const b = Math.round(wage * BONUS_SHARE), r = store.ledger.credit(b, `Employee of the week: ${JOBS[j.id].employer}`, { category: 'income', ref: `bonus:${j.id}:${sh.startedAt}` }); if (r.ok) bonus = b; }
  s.job.shift = null;
  let promoted = null;
  const next = JOBS[j.id].levels[j.level + 1];
  if (next && j.xp >= next.xpNeeded) { j.level++; promoted = next.name; receiveMessage(store, JOBS[j.id].contact, `Congratulations! You've been promoted to ${promoted}. 🎉`, 1200); }
  s.needs.mood = clamp(s.needs.mood + 6);
  store.commit('jobs');
  return { ok: true, pay: wage, promoted, bonus };
}
export function abandonShift(store) { store.state.job.shift = null; store.commit('jobs'); }

/* ---------- needs ---------- */
export const SKILLS = {
  cooking:  { name: 'Cooking',  icon: '🍳', blurb: 'Better meals fill you up more.' },
  fitness:  { name: 'Fitness',  icon: '💪', blurb: 'You tire more slowly.' },
  charisma: { name: 'Charisma', icon: '🗣️', blurb: 'Locals warm to you; better event outcomes.' },
};
/** Level from XP: 0,20,60,120,200,300… (triangular), max 10. */
export const skillLevel = (xp) => Math.min(10, Math.floor((Math.sqrt(1 + (8 * xp) / 20) - 1) / 2));
export function addSkill(store, name, xp) {
  const s = store.state; if (!SKILLS[name] || !(xp > 0)) return null;
  s.skills ||= {}; const before = skillLevel(s.skills[name] || 0);
  s.skills[name] = Math.min(10000, (s.skills[name] || 0) + xp * skillMult(s, name));   // an outgoing or active personality learns its skill a little faster
  const after = skillLevel(s.skills[name]);
  if (after > before) notify(store, { app: 'life', title: `${SKILLS[name].icon} ${SKILLS[name].name} level ${after}!`, body: SKILLS[name].blurb });
  store.commit('skills'); return after > before ? after : null;
}
export const moodWord = (n) => { const avg = (n.energy + n.hunger + n.hygiene + n.fun + n.mood) / 5; return avg > 80 ? 'Thriving' : avg > 62 ? 'Content' : avg > 42 ? 'Meh' : avg > 25 ? 'Struggling' : 'Miserable'; };

/**
 * Needs drift over time. At home (opts.home) the furniture you placed helps: comfort slows tiredness, fun-pieces slow boredom and
 * mood-pieces lift your mood a little. Every bonus is capped in data/furniture.js (HOME_CAPS), so there is no way to buy your way out of needs.
 */
export function tickNeeds(store, dtSec, opts = {}) {
  const n = store.state.needs, fit = skillLevel(store.state.skills?.fitness || 0), hb = opts.home ? homeBonuses(store.state) : null;
  n.hygiene ??= 80; n.fun ??= 65;
  n.hunger = clamp(n.hunger - dtSec * 0.045);
  n.energy = clamp(n.energy - dtSec * 0.028 * (1 - Math.min(0.4, fit * 0.04)) * (1 - (hb?.comfort ?? 0)));
  n.hygiene = clamp(n.hygiene - dtSec * 0.03);
  n.fun = clamp(n.fun - dtSec * 0.035 * (1 - (hb?.fun ?? 0)));
  const low = [n.hunger, n.energy, n.hygiene, n.fun].filter((v) => v < 15).length;
  if (low) n.mood = clamp(n.mood - dtSec * 0.05 * low * moodDecayMult(store.state));
  else n.mood = clamp(n.mood + dtSec * (0.005 + (hb?.mood ?? 0) * 0.004), 0, 100);
  const p = store.state.phone;
  p.battery = clamp(p.battery - dtSec * (p.flashlight ? 0.02 : 0.004), 1, 100);
}
export function sleep(store, opts = {}) {
  const n = store.state.needs;
  if (n.energy > 85) return { ok: false, error: "You're not tired right now." };
  const b = opts.home ? homeBonuses(store.state).sleep : 0;      // a better bed in your own place: more mood, less hunger on waking
  n.energy = 100; n.hunger = clamp(n.hunger - Math.round(10 * (1 - b))); n.mood = clamp(n.mood + Math.round(8 * (1 + b * 4))); n.hygiene = clamp((n.hygiene ?? 70) - 8);
  store.commit('needs');
  return { ok: true };
}

/* ---------- cooking ---------- */
export const RECIPES = [
  { id: 'apple_toast',  name: 'Apple Toast',    icon: '🍞', needs: { bread: 1, apple: 1 },    hunger: 42, energy: 6, mood: 6 },
  { id: 'deli_plate',   name: 'Deli Plate',     icon: '🥪', needs: { sandwich: 1, chips: 1 }, hunger: 55, energy: 8, mood: 8 },
  { id: 'bannock_milk', name: 'Bannock & Milk', icon: '🫓', needs: { bannock: 1, milk: 1 },   hunger: 48, energy: 9, mood: 9 },
  { id: 'french_toast', name: 'Prairie French Toast', icon: '🥞', needs: { bread: 1, milk: 1 }, hunger: 46, energy: 8, mood: 10 },
  { id: 'apple_crisp',  name: 'Apple Crisp',    icon: '🥧', needs: { apple: 2, bread: 1 },    hunger: 34, energy: 6, mood: 14 },
  { id: 'bannock_club', name: 'Bannock Club',   icon: '🥙', needs: { bannock: 1, sandwich: 1 }, hunger: 70, energy: 10, mood: 10 },
  { id: 'cafe_au_lait', name: 'Café au Lait',   icon: '☕', needs: { coffee: 1, milk: 1 },   hunger: 6, energy: 30, mood: 6 },
];
/** How well the cooking mini-game went (0-3 good taps): scales how filling the meal is, the mood it gives and the Cooking XP. */
export const COOK_QUALITY = [
  { name: 'Burnt',   icon: '🔥', mult: 0.6, xp: 4,  mood: -4 },
  { name: 'Good',    icon: '🙂', mult: 1.0, xp: 8,  mood: 0 },
  { name: 'Great',   icon: '😋', mult: 1.2, xp: 12, mood: 4 },
  { name: 'Perfect', icon: '🌟', mult: 1.4, xp: 16, mood: 8 },
];
export function cook(store, recipeId, quality = 1) {
  const r = RECIPES.find((x) => x.id === recipeId), s = store.state;
  if (!r) return { ok: false, error: 'Unknown recipe' };
  for (const [id, n] of Object.entries(r.needs)) if ((s.inventory[id] || 0) < n) return { ok: false, error: `Missing ingredients: ${FOOD[id].name}` };
  for (const [id, n] of Object.entries(r.needs)) { s.inventory[id] -= n; if (!s.inventory[id]) delete s.inventory[id]; }
  const bonus = 1 + skillLevel(s.skills?.cooking || 0) * 0.06;
  const q = COOK_QUALITY[Number.isInteger(quality) ? Math.max(0, Math.min(3, quality)) : 1];
  s.needs.hunger = clamp(s.needs.hunger + Math.round(r.hunger * bonus * q.mult)); s.needs.energy = clamp(s.needs.energy + r.energy); s.needs.mood = clamp(s.needs.mood + r.mood + q.mood);
  s.needs.fun = clamp((s.needs.fun ?? 60) + 6);
  tally(s, 'eaten'); tally(s, 'cooked');
  store.commit('needs'); addSkill(store, 'cooking', q.xp);
  return { ok: true, recipe: r, quality: q };
}

/* ---------- activities (Sims-style: do a thing, change needs, grow skills) ---------- */
export const ACTIVITIES = {
  shower:  { label: 'Taking a shower…',  secs: 3, needs: { hygiene: 100, mood: 4 } },
  tv:      { label: 'Watching TV…',      secs: 4, needs: { fun: 22, energy: -2 } },
  read:    { label: 'Reading…',          secs: 4, needs: { fun: 14, mood: 3 }, skill: ['charisma', 3] },
  treadmill:{ label: 'Running on the treadmill…', secs: 5, needs: { energy: -12, hunger: -5, hygiene: -10, fun: 10, mood: 4 }, skill: ['fitness', 10], minEnergy: 20 },
  weights: { label: 'Lifting weights…',  secs: 5, needs: { energy: -14, hunger: -6, hygiene: -9, fun: 8 }, skill: ['fitness', 12], minEnergy: 25 },
  yoga:    { label: 'Stretching on the mat…', secs: 4, needs: { energy: -4, hygiene: -3, fun: 8, mood: 8 }, skill: ['fitness', 5] },
  canvass: { label: 'Handing out flyers…', secs: 6, needs: { energy: -8, hygiene: -4, fun: 4, mood: 2 }, skill: ['charisma', 6], minEnergy: 20,
    requires: (store) => { const p = store.state.politics; if (!p?.vote) return 'Vote first (Town Hall app), then you can hand out flyers.'; if (p.points >= MAX_CAMPAIGN_POINTS) return 'Your campaign is already at full strength.'; if (store.now() - (p.lastCanvass || 0) < CANVASS_COOLDOWN_MS) return 'Give people a breather — try again in a moment.'; return null; } },
  piano:   { label: 'Playing the piano…', secs: 5, needs: { energy: -3, fun: 16, mood: 6 }, skill: ['charisma', 6], minEnergy: 15 },
  paint:   { label: 'Painting at the easel…', secs: 5, needs: { energy: -3, fun: 14, mood: 7 }, skill: ['charisma', 5], minEnergy: 15 },
  gaming:  { label: 'Playing a game…', secs: 4, needs: { energy: -4, fun: 24 }, minEnergy: 10 },
  water:   { label: 'Having a drink of water…', secs: 2, needs: { energy: 3, hunger: 1 } },
  // out and about (docs/AMAZING.md G6): every chip on a place card is something you can actually do there
  bench:   { label: 'Reading on a park bench…', secs: 5, needs: { fun: 12, mood: 6, energy: 2 }, skill: ['charisma', 2] },
  people:  { label: 'People-watching…', secs: 5, needs: { fun: 10, mood: 5 }, skill: ['charisma', 3] },
  buskers: { label: 'Listening to the buskers…', secs: 5, needs: { fun: 14, mood: 5 } },
  window:  { label: 'Window shopping…', secs: 4, needs: { fun: 8, mood: 3, energy: -2 } },
  geese:   { label: 'Watching the geese on Wascana…', secs: 5, needs: { fun: 10, mood: 8 } },
  shore:   { label: 'Walking the shoreline…', secs: 6, needs: { energy: -4, fun: 10, mood: 7, hygiene: -2 }, skill: ['fitness', 4], minEnergy: 10 },
  sky:     { label: 'Watching the big prairie sky…', secs: 5, needs: { mood: 10, fun: 6 } },
  grounds: { label: 'Walking the Legislative grounds…', secs: 6, needs: { energy: -3, fun: 8, mood: 6 }, skill: ['fitness', 3] },
};
/** Pre-check so the UI can refuse before starting a progress bar. */
export function activityBlocked(store, id) { const a = own(ACTIVITIES, id) ? ACTIVITIES[id] : null; if (!a) return 'Unknown activity'; if (a.minEnergy && store.state.needs.energy < a.minEnergy) return "You're too tired for that. Rest or grab a coffee."; return a.requires?.(store) ?? null; }
/** Apply an activity's effects (called when its progress bar completes). Validates energy so you can't train while exhausted. */
export function doActivity(store, id, opts = {}) {
  const a = own(ACTIVITIES, id) ? ACTIVITIES[id] : null, n = store.state.needs; if (!a) return { ok: false, error: 'Unknown activity' };
  const bad = activityBlocked(store, id); if (bad) return { ok: false, error: bad };
  // at home, your furniture makes the same activity pay a little more (fun from TV/games/stereo, comfort for resting, skill XP from gear)
  const hb = opts.home ? homeBonuses(store.state, a.skill?.[0] ?? null) : null, pm = activityMods(store.state, id, { home: !!opts.home });   // your interests and personality (core/profile.js)
  const funBoost = (hb ? 1 + hb.fun + (id === 'read' || id === 'tv' ? hb.comfort : 0) : 1) * pm.fun;
  for (const [k, v] of Object.entries(a.needs)) n[k] = clamp((n[k] ?? 50) + (k === 'fun' && v > 0 ? Math.round(v * funBoost) : v) + (k === 'mood' && v > 0 && hb ? Math.round(hb.mood) : 0));
  if (a.skill) addSkill(store, a.skill[0], a.skill[1] * (a.skill[0] === 'fitness' ? policyMult(store.state, 'fitness') : 1) * (hb ? 1 + hb.skill : 1) * pm.skill);
  tally(store.state, 'activities');
  store.commit('needs'); return { ok: true, activity: a };
}
