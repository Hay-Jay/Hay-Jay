import { FOOD, CLOTHES, SLOTS, SLOT_KEY, SKIN_TONES, HAIR_COLORS, EYE_COLORS, HAIR_STYLES, FACE_SHAPES, BODY_TYPES, FACIAL_HAIR, EXPRESSIONS, LIP_COLORS, FRAMES, STORE_STOCK, ITEM_NAME } from '../data/catalog.js';
import { GENDERS, GENDER_LOOKS, INTERESTS, PERSONALITIES, DREAMS, MAX_INTERESTS, sanitizeProfile, toggleInterest } from '../core/profile.js';
import { BACKGROUNDS, BACKGROUND_BY_ID, backgroundOdds } from '../core/background.js';
import { RECIPES, COOK_QUALITY, skillLevel } from '../core/game.js';
import { gamedayStatus, buyTicket, watchGame, HOME_TEAM, TICKET_PRICE, WATCH_SECS, GAME_WEEKDAYS } from '../core/gameday.js';
import { fmtMoney } from '../core/ledger.js';
import { ICON } from './icons.js';
import { FURNITURE, WALLS, FLOORS, WALL_PRICE, FLOOR_PRICE, SELL_RATIO } from '../data/furniture.js';
import { buyFurniture, sellFurniture, setStyle, ownedCount, placedCount, availableToPlace } from '../core/home.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Modal / panel manager for shops, menus, wardrobe & character creator. One panel at a time. */
export class Panels {
  constructor(root, ctx) {
    this.root = root; this.ctx = ctx; this.cur = null;
    // a backdrop click closes only panels that may be dismissed: the creator, timed activities and life events must be finished with their own buttons
    // (clicking the 3D character behind the creator used to end it and start the game with the default look)
    root.addEventListener('click', (e) => { if (e.target === root && this.cur && this.cur.dismissable !== false) this.close(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.cur && this.cur.dismissable !== false) this.close(); });
  }
  get open() { return !!this.cur; }
  close() { if (!this.cur) return; const c = this.cur; this.cur = null; this.root.classList.remove('on'); this.root.innerHTML = ''; c.onClose?.(); this.ctx.onPanel?.(false); }
  _show(html, cls, opts = {}) {
    this.close(); this.cur = opts; this.root.innerHTML = `<div class="panel ${cls}" role="dialog" aria-modal="true">${html}</div>`; this.root.classList.add('on'); this.ctx.onPanel?.(true);
    return this.root.firstChild;
  }

  /** Generic choice menu. buttons: [{label, run, primary, danger}] */
  menu(title, text, buttons) {
    const p = this._show(`<h3>${esc(title)}</h3><p class="pm">${esc(text)}</p><div class="pbtns">${buttons.map((b, i) => `<button class="btn ${b.primary ? 'primary' : ''} ${b.danger ? 'danger' : ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>`, 'menu');
    p.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const btn = buttons[+b.dataset.i]; this.close(); btn.run?.(); });
  }

  /**
   * The daily gift card (docs/AMAZING.md G4): seven stamps you never lose. `st` is dailyStatus(), `amounts` the seven rewards in cents.
   * onClaim(buttonEl) returns the claim result; the card re-renders as "claimed".
   */
  dailyCard(st, amounts, { onClaim, onBank, fmt }) {
    const render = (s) => {
      const got = s.ready ? s.streak : s.day;   // stamps already on the card
      p.innerHTML = `<div class="ev-ic">🎁</div><h3>Daily gift</h3>
        <div class="stamps">${amounts.map((a, i) => `<div class="stamp ${i < got ? 'got' : ''} ${s.ready && i === s.day - 1 ? 'today' : ''}"><em>${i === 6 ? '🌟' : '🌾'}</em>${i + 1}</div>`).join('')}</div>
        <p class="pm">${s.ready ? `Stamp ${s.day} of 7 is ready: <b>${fmt(s.amount)}</b>.` : `Stamp ${s.day} collected. Come back tomorrow for the next one (${fmt(amounts[s.day % 7])}).`}<br><small>Missed a day? No problem: your stamps never reset.</small></p>
        <div class="pbtns col">${s.ready ? `<button class="btn primary" data-claim>Claim ${fmt(s.amount)}</button>` : '<button class="btn primary" data-close>See you tomorrow</button>'}<button class="btn" data-bank>Open Bank app</button></div>
        <p class="fine">Prairie Dollars are a fictional in-game currency.</p>`;
    };
    const p = this._show('', 'menu daily'); render(st);
    p.addEventListener('click', (e) => {
      const c = e.target.closest('[data-claim]'); if (c) { const r = onClaim(c); if (r?.ok) { render({ ready: false, day: r.day, amount: 0, streak: r.day }); const me = this.cur; setTimeout(() => { if (this.cur === me) this.close(); }, 1700); } return; }   // the stamp lands, then the card gets out of the way
      if (e.target.closest('[data-close]')) return this.close();
      if (e.target.closest('[data-bank]')) { this.close(); onBank?.(); }
    });
  }

  /**
   * Goodnight (docs/AMAZING.md G9): the day's tally counting up line by line, then tomorrow in Regina (the real forecast, or a labelled simulation)
   * and what is on. `d` = { name, tally, tomorrow, live, sunrise, next, fmt }; onWake runs when you press the button.
   */
  goodnight(d, onWake) {
    const lines = [
      ['💰', 'Earned today', d.tally.earned ? `+${d.fmt(d.tally.earned)}` : '—'],
      ...d.tally.top.slice(0, 3).map((x) => ['·', esc(x.memo), d.fmt(x.amount)]),
      ['🧾', 'Spent today', d.tally.spent ? `−${d.fmt(d.tally.spent)}` : '—'],
    ];
    const t = d.tomorrow;
    const p = this._show(`<div class="gn-moon">🌙</div><h3>Goodnight, ${esc(d.name)}</h3>
      <div class="gn-lines">${lines.map((l, i) => `<div class="gn-line ${l[0] === '·' ? 'sub' : ''}" style="animation-delay:${0.25 + i * 0.28}s"><span>${l[0]} ${l[1]}</span><b>${l[2]}</b></div>`).join('')}</div>
      ${t ? `<div class="gn-tomorrow" style="animation-delay:${0.4 + lines.length * 0.28}s"><small>Tomorrow in Regina${d.live ? '' : ' · SIMULATED'}</small><b>${t.icon} ${esc(t.text)} · ${t.hi}° / ${t.lo}°</b>${d.sunrise ? `<small>Sunrise ${esc(d.sunrise)}</small>` : ''}</div>` : ''}
      ${d.next ? `<p class="gn-next" style="animation-delay:${0.6 + lines.length * 0.28}s">${esc(d.next)}</p>` : ''}
      <div class="pbtns"><button class="btn primary" data-wake>☀️ Good morning!</button></div>`, 'menu goodnight', { dismissable: false, onClose: onWake });
    p.querySelector('[data-wake]').onclick = () => this.close();
  }

  /** Why you feel this way (core/moodlets.js): each reason with its sign. */
  moodlets(list, mood) {
    const p = this._show(`<div class="ev-ic">${mood.face}</div><h3>Feeling ${esc(mood.label.toLowerCase())}</h3>
      <div class="ml-list">${list.length ? list.map((m) => `<div class="ml ${m.v > 0 ? 'up' : m.v < 0 ? 'down' : ''}"><span>${m.icon}</span><b>${esc(m.text)}</b><i>${m.v > 0 ? '+' + m.v : m.v < 0 ? m.v : '·'}</i></div>`).join('') : '<p class="pm">Nothing in particular. Just another day in Regina.</p>'}</div>
      <div class="pbtns"><button class="btn primary" data-ok>Got it</button></div>`, 'menu moodlets');
    p.querySelector('[data-ok]').onclick = () => this.close();
  }

  /** Timed activity with a progress bar (input is blocked while a panel is open). */
  progress(label, secs, onDone, { stop = true, onStop = null } = {}) {
    const p = this._show(`<h3>${esc(label)}</h3><div class="prog"><i></i></div>${stop ? '<div class="pbtns"><button class="btn" data-stop>Stop</button></div>' : ''}`, 'menu prog-panel', { dismissable: false });
    const bar = p.querySelector('.prog i'); let done = false; const t0 = performance.now();
    const tick = () => { if (done || this.cur?.stopped) return; const k = Math.min(1, (performance.now() - t0) / (secs * 1000)); bar.style.width = k * 100 + '%'; if (k >= 1) { done = true; this.close(); onDone?.(); } else requestAnimationFrame(tick); };
    const sb = p.querySelector('[data-stop]'); if (sb) sb.onclick = () => { done = true; this.close(); onStop?.(); };
    requestAnimationFrame(tick);
  }

  /** Life event card: shows title/text/choices; resolves via ctx callbacks. */
  event(ev, { can, pick, onClose }) {
    const render = (result) => {
      p.innerHTML = result
        ? `<div class="ev-ic">${ev.icon}</div><h3>${esc(ev.title)}</h3><p class="pm">${esc(result.result)}</p>${result.summary ? `<p class="ev-sum">${esc(result.summary)}</p>` : ''}<div class="pbtns"><button class="btn primary" data-ok>Continue</button></div>`
        : `<div class="ev-ic">${ev.icon}</div><h3>${esc(ev.title)}</h3><p class="pm">${esc(ev.text)}</p><div class="pbtns col">${ev.choices.map((c, i) => { const a = can(i); return `<button class="btn ${i === 0 ? 'primary' : ''}" data-i="${i}" ${a.ok ? '' : 'disabled'} title="${a.ok ? '' : esc(a.why)}">${esc(c.label)}${a.ok ? '' : ` <small>(${esc(a.why)})</small>`}</button>`; }).join('')}</div>`;
    };
    const p = this._show('', 'menu event', { dismissable: false, onClose }); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-ok]')) return this.close();
      const b = e.target.closest('[data-i]'); if (!b) return;
      const r = pick(+b.dataset.i); if (!r.ok) { this.ctx.toast(r.error, 'warn'); return; } render(r);
    });
  }

  /** Grocery-style shop. */
  shop(title, ids, where) {
    const { store, G } = this.ctx;
    const render = () => {
      const bal = store.state.bank.balance;
      p.innerHTML = `<div class="ph"><h3>${esc(title)}</h3><span class="pill">${fmtMoney(bal)}</span><button class="x" data-x aria-label="Close">${ICON.close}</button></div>
        <div class="items">${ids.map((id) => { const f = FOOD[id], own = store.state.inventory[id] || 0, price = G.priceFor(store, id); return `<div class="item"><div class="emoji">${f.icon}</div><b>${esc(f.name)}</b><small>+${f.hunger} hunger${f.energy > 5 ? ` · +${f.energy} energy` : ''}</small><div class="buy"><span>${fmtMoney(price)}${price !== f.price ? ` <s>${fmtMoney(f.price)}</s>` : ''}</span><button class="btn small primary" data-buy="${id}" ${price > bal ? 'disabled' : ''}>Buy</button></div>${own ? `<em>You have ${own} · <button class="btn small eat" data-eat="${id}">Eat now</button></em>` : ''}</div>`; }).join('')}</div>
        <p class="fine">${G.priceFor(store, ids[0]) !== FOOD[ids[0]].price ? 'Sale prices thanks to the mayor\'s policy. ' : ''}Eat now, or take it home: it keeps in your fridge.</p>`;
    };
    const p = this._show('', 'shop'); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const ea = e.target.closest('[data-eat]');
      if (ea) { const b0 = this.ctx.fx?.snap(); const r = G.consume(store, ea.dataset.eat); if (r.ok) { this.ctx.player.pose?.('eat', 2.4); this.ctx.toast(`Ate ${r.food.name}. Yum!`, 'good'); if (b0) this.ctx.fx.gains(b0); } render(); return; }
      const b = e.target.closest('[data-buy]'); if (!b) return;
      const b0 = this.ctx.fx?.snap(), r = G.buyItem(store, b.dataset.buy, 1, where);
      if (r.ok) { this.ctx.audio?.chime('pop'); if (b0) this.ctx.fx.gains(b0); this.ctx.toast(`Bought ${ITEM_NAME(b.dataset.buy)}. Tap Eat now, or save it for home.`, 'good'); } else { this.ctx.audio?.blip('error'); this.ctx.toast(r.error, 'warn'); }
      render();
    });
  }

  /** Clothing store with try-on preview. */
  clothingShop() {
    const { store, G } = this.ctx; let tab = 'top'; let preview = null; // {slotKey, prev}
    const restore = () => { if (preview) { store.state.player.look[preview.key] = preview.prev; preview = null; this.ctx.rebuildPlayer(); } };
    const render = () => {
      const s = store.state, bal = s.bank.balance;
      const items = Object.values(CLOTHES).filter((c) => c.slot === tab && c.price > 0);
      p.innerHTML = `<div class="ph"><h3>Prairie Threads</h3><span class="pill">${fmtMoney(bal)}</span><button class="x" data-x aria-label="Close">${ICON.close}</button></div>
        <div class="tabs">${SLOTS.map((t) => `<button class="${t === tab ? 'on' : ''}" data-tab="${t}">${{ top: 'Tops', bottom: 'Bottoms', shoes: 'Shoes', head: 'Headwear', face: 'Eyewear', neck: 'Scarves' }[t]}</button>`).join('')}</div>
        <div class="items">${items.map((c) => { const own = s.wardrobe.includes(c.id), worn = s.player.look[SLOT_KEY[c.slot]] === c.id; return `<div class="item"><div class="swatch big" style="background:${c.color}"></div><b>${esc(c.name)}</b><div class="buy"><span>${own ? 'Owned' : fmtMoney(G.priceFor(store, c.id))}</span>${own ? `<button class="btn small ${worn ? 'on' : ''}" data-wear="${c.id}">${worn ? 'Worn' : 'Wear'}</button>` : `<button class="btn small" data-try="${c.id}">Try on</button><button class="btn small primary" data-buy="${c.id}" ${G.priceFor(store, c.id) > bal ? 'disabled' : ''}>Buy</button>`}</div></div>`; }).join('') || '<p class="empty">Nothing in this category</p>'}</div>
        <p class="fine">Try on is a preview — nothing is charged until you buy. Look in the mirror to see your outfit.</p>`;
    };
    const p = this._show('', 'shop wide', { onClose: restore, side: true }); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); return; }
      const tr = e.target.closest('[data-try]');
      if (tr) { const c = CLOTHES[tr.dataset.try], key = SLOT_KEY[c.slot]; if (!preview) preview = { key, prev: store.state.player.look[key] }; else if (preview.key !== key) { restore(); preview = { key, prev: store.state.player.look[key] }; } store.state.player.look[key] = c.id; this.ctx.rebuildPlayer(); return; }
      const wr = e.target.closest('[data-wear]'); if (wr) { preview = null; G.equip(store, wr.dataset.wear); this.ctx.rebuildPlayer(); render(); return; }
      const by = e.target.closest('[data-buy]');
      if (by) { const id = by.dataset.buy; preview = null; const r = G.buyItem(store, id, 1, 'Prairie Threads'); if (r.ok) { G.equip(store, id); this.ctx.audio?.blip('cash'); this.ctx.toast(`Bought & wearing ${ITEM_NAME(id)}`, 'good'); this.ctx.rebuildPlayer(); } else { this.ctx.audio?.blip('error'); this.ctx.toast(r.error, 'warn'); } render(); }
    });
  }

  /** Wardrobe (owned clothing). */
  wardrobe() { this.characterPanel({ creator: false }); }

  /** Character creator (new life) or wardrobe (clothing only). */
  characterPanel({ creator = false, onDone } = {}) {
    const { store, G } = this.ctx; const look = store.state.player.look;
    const groups = creator
      ? [['You', 'you'], ['Face', 'face'], ['Hair', 'hair'], ['Body', 'body'], ['Outfit', 'outfit']]
      : [['Outfit', 'outfit']];
    let tab = groups[0][1];
    const sw = (arr, key, isIdx = true) => `<div class="swatches">${arr.map((c, i) => `<button class="sw ${look[key] === (isIdx ? i : c) ? 'on' : ''}" style="background:${c}" data-k="${key}" data-v="${isIdx ? i : c}" aria-label="${key} ${i + 1}"></button>`).join('')}</div>`;
    const chips = (arr, key) => `<div class="chips-sel">${arr.map((c) => `<button class="${look[key] === c ? 'on' : ''}" data-k="${key}" data-v="${c}">${esc(c.replace('-', ' '))}</button>`).join('')}</div>`;
    const body = () => {
      const s = store.state;
      if (tab === 'you') {   // who you are (core/profile.js): it shapes what fits you, not what you are allowed to do
        const pr = sanitizeProfile(s.profile), g = s.player.gender, pers = pr.personality ? PERSONALITIES[pr.personality] : null;
        return `<h4>I am</h4><div class="chips-sel">${Object.entries(GENDERS).map(([id, x]) => `<button class="${g === id ? 'on' : ''}" data-gender="${id}">${x.name} <small>${x.pronouns}</small></button>`).join('')}</div>
          <h4>Into <small class="muted">· pick up to ${MAX_INTERESTS}</small></h4><div class="chips-sel">${Object.entries(INTERESTS).map(([id, x]) => `<button class="${pr.interests.includes(id) ? 'on' : ''}" data-interest="${id}">${x.icon} ${x.name}</button>`).join('')}</div>
          <h4>Personality</h4><div class="chips-sel">${Object.entries(PERSONALITIES).map(([id, x]) => `<button class="${pr.personality === id ? 'on' : ''}" data-personality="${id}">${x.icon} ${x.name}</button>`).join('')}</div>${pers ? `<p class="you-note">${pers.icon} ${esc(pers.blurb)}</p>` : ''}
          <h4>Your dream</h4><div class="dream-pick">${Object.entries(DREAMS).map(([id, x]) => `<button class="${pr.dream === id ? 'on' : ''}" data-dream="${id}"><span>${x.icon}</span><b>${x.name}</b><small>${x.goal}</small></button>`).join('')}</div>
          <p class="you-note">Your family background is drawn at random when you start, like real life: most people get by, and rich parents are rare.</p>`;
      }
      if (tab === 'face') return `<h4>Skin tone</h4>${sw(SKIN_TONES, 'skin')}<h4>Face shape</h4>${chips(FACE_SHAPES, 'face')}<h4>Eye colour</h4>${sw(EYE_COLORS, 'eyes')}<h4>Lip colour</h4>${sw(LIP_COLORS, 'lips')}<h4>Expression</h4>${chips(EXPRESSIONS, 'expression')}<h4>Facial hair</h4>${chips(FACIAL_HAIR, 'facialHair')}`;
      if (tab === 'hair') return `<h4>Style</h4>${chips(HAIR_STYLES, 'hair')}<h4>Colour</h4>${sw(HAIR_COLORS, 'hairColor')}`;
      if (tab === 'body') return `<h4>Frame</h4><div class="chips-sel">${FRAMES.map((f) => `<button class="${(look.frame ?? 'male') === f ? 'on' : ''}" data-k="frame" data-v="${f}">${f === 'male' ? 'Masculine' : 'Feminine'}</button>`).join('')}</div><h4>Build</h4>${chips(BODY_TYPES, 'body')}<h4>Height</h4><input type="range" min="0.92" max="1.08" step="0.01" value="${look.height}" data-h aria-label="Height"><small class="muted">${Math.round(175 * look.height)} cm</small>`;
      return SLOTS.map((slot) => { const owned = s.wardrobe.map((id) => CLOTHES[id]).filter((c) => c.slot === slot); return `<h4>${{ top: 'Top', bottom: 'Bottom', shoes: 'Shoes', head: 'Headwear', face: 'Eyewear', neck: 'Scarf' }[slot]}</h4><div class="swatches">${owned.map((c) => `<button class="sw cloth ${look[SLOT_KEY[slot]] === c.id ? 'on' : ''}" style="background:${c.id.startsWith('none_') ? 'repeating-linear-gradient(45deg,#444,#444 4px,#222 4px,#222 8px)' : c.color}" data-cloth="${c.id}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`).join('')}</div>`; }).join('') + `<p class="fine">${creator ? 'Buy more at Prairie Threads.' : 'Buy more clothing at Prairie Threads on Victoria Ave.'}</p>`;
    };
    const render = () => {
      p.innerHTML = `<div class="ph"><h3>${creator ? 'Create your character' : 'Wardrobe'}</h3>${creator ? '' : `<button class="x" data-x aria-label="Close">${ICON.close}</button>`}</div>
        ${creator ? `<label class="namef">Name<input data-name maxlength="16" value="${esc(store.state.player.name)}" autocomplete="off"></label>` : ''}
        ${groups.length > 1 ? `<div class="tabs">${groups.map(([n, k]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>` : ''}
        <div class="cbody">${body()}</div>
        ${creator ? `<div class="pbtns"><button class="btn" data-rand>Randomise</button><button class="btn primary" data-done>Start my life in Regina</button></div>` : ''}`;
    };
    const p = this._show('', 'char side', { dismissable: !creator, onClose: () => onDone?.(!creator) }); render();
    let rafH;
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); return; }
      const gd = e.target.closest('[data-gender]');
      if (gd) {   // a starting look to go with it (hair, build, facial hair); every style stays open on the other tabs
        const id = gd.dataset.gender, L = GENDER_LOOKS[id], pick = (a) => a[Math.floor(Math.random() * a.length)];
        if (store.state.player.gender !== id) { Object.assign(look, { hair: pick(L.hair), facialHair: pick(L.facialHair), body: pick(L.body) }, id === 'woman' ? { frame: 'female', lips: Math.max(1, look.lips || 0) } : id === 'man' ? { frame: 'male', lips: 0 } : {}); this.ctx.rebuildPlayer(); }
        store.state.player.gender = id; store.commit('look'); render(); return;
      }
      const it = e.target.closest('[data-interest]'); if (it) { const pr = sanitizeProfile(store.state.profile); const next = toggleInterest(pr, it.dataset.interest); if (next.length === pr.interests.length && !pr.interests.includes(it.dataset.interest)) this.ctx.toast(`Pick up to ${MAX_INTERESTS}: tap one to swap it out.`, 'info'); store.state.profile = { ...pr, interests: next }; render(); return; }
      const ps = e.target.closest('[data-personality]'); if (ps) { store.state.profile = { ...sanitizeProfile(store.state.profile), personality: ps.dataset.personality }; render(); return; }
      const dr = e.target.closest('[data-dream]'); if (dr) { store.state.profile = { ...sanitizeProfile(store.state.profile), dream: dr.dataset.dream }; render(); return; }
      const k = e.target.closest('[data-k]'); if (k) { const v = k.dataset.v; look[k.dataset.k] = /^\d+$/.test(v) ? +v : v; this.ctx.rebuildPlayer(); render(); store.commit('look'); return; }
      const cl = e.target.closest('[data-cloth]'); if (cl) { G.equip(store, cl.dataset.cloth); this.ctx.rebuildPlayer(); render(); return; }
      if (e.target.closest('[data-rand]')) {
        const pick = (a) => a[Math.floor(Math.random() * a.length)], g = store.state.player.gender, L = GENDER_LOOKS[g];
        const frame = g === 'woman' ? 'female' : g === 'man' ? 'male' : pick(FRAMES), fem = frame === 'female';
        Object.assign(look, { frame, lips: fem ? 1 + Math.floor(Math.random() * (LIP_COLORS.length - 1)) : 0, skin: Math.floor(Math.random() * SKIN_TONES.length), hair: pick(L?.hair ?? HAIR_STYLES), hairColor: Math.floor(Math.random() * HAIR_COLORS.length), eyes: Math.floor(Math.random() * EYE_COLORS.length), face: pick(FACE_SHAPES), body: pick(L?.body ?? BODY_TYPES), facialHair: L ? pick(L.facialHair) : fem ? 'none' : pick(FACIAL_HAIR), expression: pick(['neutral', 'smile', 'smile']), height: (fem ? 0.93 : 0.96) + Math.random() * 0.09 });
        this.ctx.rebuildPlayer(); render(); return;
      }
      if (e.target.closest('[data-done]')) { const nm = p.querySelector('[data-name]').value.trim() || 'Alex'; store.state.player.name = nm.slice(0, 16); this.close(); }
    });
    p.addEventListener('input', (e) => { if (e.target.dataset.h !== undefined) { look.height = +e.target.value; cancelAnimationFrame(rafH); rafH = requestAnimationFrame(() => this.ctx.rebuildPlayer()); } });
  }

  /**
   * The family you were born into (core/background.js): a short roll through the possibilities, then where you landed, the odds, what it gives
   * you and what it costs you. `onDone` starts the life.
   */
  backgroundReveal(tierId, onDone) {
    const b = BACKGROUND_BY_ID[tierId]; if (!b) { onDone?.(); return; }
    const p = this._show(`<div class="bg-roll"><div class="bg-dice" aria-hidden="true">🎲</div><h3>Your family</h3><div class="bg-slot"><span class="bg-ic">${BACKGROUNDS[0].icon}</span><b>${esc(BACKGROUNDS[0].name)}</b></div><p class="muted">Rolling the dice on the family you were born into…</p></div>`, 'menu bg-panel', { dismissable: false });
    const slot = p.querySelector('.bg-slot'); let i = 0, delay = 70; const reduce = matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const land = () => {
      const odds = backgroundOdds(b.id);
      p.innerHTML = `<div class="bg-card t-${b.id}"><div class="bg-big">${b.icon}</div><small class="bg-odds">${odds}% of people start here</small><h3>${esc(b.name)}</h3><p>${esc(b.story)}</p>
        <h4>You start with</h4><ul class="bg-gets">${b.gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>${b.costs ? `<p class="bg-costs">The catch: ${esc(b.costs)}</p>` : ''}
        <div class="pbtns"><button class="btn primary wide" data-go>Start my life in Regina</button></div></div>`;
      this.ctx.audio?.chime?.(b.weight <= 7 ? 'fanfare' : 'gain'); if (b.weight <= 7) this.ctx.fx?.juice?.confetti?.(b.id === 'rich' ? 110 : 60);
      p.querySelector('[data-go]').onclick = () => { this.close(); onDone?.(); };
    };
    const spin = () => {   // slows down like a wheel, then lands on the result
      const x = BACKGROUNDS[i++ % BACKGROUNDS.length]; slot.innerHTML = `<span class="bg-ic">${x.icon}</span><b>${esc(x.name)}</b>`; this.ctx.audio?.blip?.('tick');
      delay *= 1.16; if (delay > 420) { setTimeout(land, 380); return; } setTimeout(spin, delay);
    };
    if (reduce) land(); else setTimeout(spin, 300);
  }

  /** Furniture catalogue: buy (and sell unplaced pieces). */
  furnitureShop(onChange) {
    const { store } = this.ctx; let cat = 'All';
    const cats = ['All', ...new Set(Object.values(FURNITURE).map((f) => f.cat))];
    const render = () => {
      const s = store.state, bal = s.bank.balance, items = Object.values(FURNITURE).filter((f) => cat === 'All' || f.cat === cat);
      p.innerHTML = `<div class="ph"><h3>🛋️ Furniture shop</h3><span class="pill">${fmtMoney(bal)}</span><button class="x" data-x aria-label="Close">${ICON.close}</button></div>
        <div class="tabs">${cats.map((c) => `<button class="${c === cat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
        <div class="items">${items.map((f) => { const own = ownedCount(s, f.id), free = availableToPlace(s, f.id); return `<div class="item"><div class="swatch big" style="background:${f.color}"></div><b>${f.name}</b><small>${f.w}×${f.d} m${own ? ` · own ${own} (${free} in storage)` : ''}</small><div class="buy"><span>${fmtMoney(f.price)}</span>${free > 0 ? `<button class="btn small" data-sell="${f.id}" title="Sell for ${fmtMoney(Math.floor(f.price * SELL_RATIO))}">Sell</button>` : ''}<button class="btn small primary" data-buy="${f.id}" ${f.price > bal ? 'disabled' : ''}>Buy</button></div></div>`; }).join('')}</div>
        <p class="fine">Buy here, then place it with Redecorate on your computer. Selling returns ${Math.round(SELL_RATIO * 100)}% of the price. Souvenir posters from trips are free.</p>`;
    };
    const p = this._show('', 'shop wide'); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; render(); return; }
      const b = e.target.closest('[data-buy]'); const sl = e.target.closest('[data-sell]');
      if (b) { const r = buyFurniture(store, b.dataset.buy); if (r.ok) { this.ctx.audio?.blip('cash'); this.ctx.toast(`Bought ${FURNITURE[b.dataset.buy].name}`, 'good'); } else { this.ctx.audio?.blip('error'); this.ctx.toast(r.error, 'warn'); } render(); onChange?.(); }
      if (sl) { const r = sellFurniture(store, sl.dataset.sell); this.ctx.toast(r.ok ? `Sold for ${fmtMoney(r.refund)}` : r.error, r.ok ? 'good' : 'warn'); render(); onChange?.(); }
    });
  }
  /** Wall colour + flooring. */
  styleMenu(onChange) {
    const { store } = this.ctx;
    const render = () => {
      const h = store.state.home, ownedW = h.walls || ['cream'], ownedF = h.floors || ['oak'];
      p.innerHTML = `<div class="ph"><h3>🎨 Paint & flooring</h3><span class="pill">${fmtMoney(store.state.bank.balance)}</span><button class="x" data-x aria-label="Close">${ICON.close}</button></div>
        <h4 class="subh">Walls · ${fmtMoney(WALL_PRICE)} first time</h4><div class="swatches">${Object.entries(WALLS).map(([k, [n, c]]) => `<button class="sw ${h.wall === k ? 'on' : ''}" data-wall="${k}" style="background:${c}" title="${n}${ownedW.includes(k) ? '' : ' · ' + fmtMoney(WALL_PRICE)}" aria-label="${n}"></button>`).join('')}</div>
        <h4 class="subh">Floors · ${fmtMoney(FLOOR_PRICE)} first time</h4><div class="swatches">${Object.entries(FLOORS).map(([k, [n, , c]]) => `<button class="sw ${h.floor === k ? 'on' : ''}" data-floor="${k}" style="background:${c}" title="${n}${ownedF.includes(k) ? '' : ' · ' + fmtMoney(FLOOR_PRICE)}" aria-label="${n}"></button>`).join('')}</div>
        <p class="fine">Styles you've bought can be switched freely.</p>`;
    };
    const p = this._show('', 'shop'); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const w = e.target.closest('[data-wall]'), f = e.target.closest('[data-floor]');
      const r = w ? setStyle(store, 'wall', w.dataset.wall) : f ? setStyle(store, 'floor', f.dataset.floor) : null; if (!r) return;
      if (r.ok) { this.ctx.audio?.blip('ok'); onChange?.(); } else { this.ctx.audio?.blip('error'); this.ctx.toast(r.error, 'warn'); } render();
    });
  }

  /** Fridge: eat stored food. */
  fridge() {
    const { store, G } = this.ctx;
    const render = () => {
      const inv = Object.entries(store.state.inventory);
      p.innerHTML = `<div class="ph"><h3>Fridge & pantry</h3><button class="x" data-x aria-label="Close">${ICON.close}</button></div><div class="items">${inv.length ? inv.map(([id, q]) => `<div class="item"><div class="emoji">${FOOD[id].icon}</div><b>${esc(FOOD[id].name)} ×${q}</b><small>+${FOOD[id].hunger} hunger</small><div class="buy"><button class="btn small primary" data-eat="${id}">Eat</button></div></div>`).join('') : '<p class="empty big">Nothing here yet.<br>Buy groceries at Prairie Corner Market.</p>'}</div>`;
    };
    const p = this._show('', 'shop'); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const b = e.target.closest('[data-eat]'); if (!b) return; const b0 = this.ctx.fx?.snap(), r = G.consume(store, b.dataset.eat);
      if (r.ok) { this.ctx.player.pose?.('eat', 2.4); this.ctx.toast(`Ate ${r.food.name}`, 'good'); if (b0) this.ctx.fx.gains(b0); } render();
    });
  }
  cook() {
    const { store, G } = this.ctx;
    const render = () => {
      const inv = store.state.inventory;
      p.innerHTML = `<div class="ph"><h3>Cook a meal</h3><button class="x" data-x aria-label="Close">${ICON.close}</button></div><div class="items">${RECIPES.map((r) => { const ok = Object.entries(r.needs).every(([id, n]) => (inv[id] || 0) >= n); return `<div class="item"><div class="emoji">${r.icon}</div><b>${r.name}</b><small>${Object.entries(r.needs).map(([id, n]) => `${n}× ${FOOD[id].name}`).join(' + ')}</small><small>+${r.hunger} hunger · +${r.mood} mood</small><div class="buy"><button class="btn small primary" data-cook="${r.id}" ${ok ? '' : 'disabled'}>Cook</button></div></div>`; }).join('')}</div>`;
    };
    const p = this._show('', 'shop'); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const b = e.target.closest('[data-cook]'); if (!b) return;
      this.cookGame(b.dataset.cook);
    });
  }

  /**
   * The cooking mini-game: three steps (chop, stir, plate). A marker sweeps across a bar; tap when it is in the green. Each good tap makes the
   * meal better (Burnt, Good, Great, Perfect: core/game.js COOK_QUALITY). Higher Cooking skill widens the green. Ingredients are only used
   * when the meal is served, so closing early costs nothing.
   */
  cookGame(recipeId) {
    const { store, G } = this.ctx, rec = RECIPES.find((r) => r.id === recipeId); if (!rec) return;
    const STEPS = [['🔪', 'Chop'], ['🥄', 'Stir'], ['🍽️', 'Plate']], lvl = skillLevel(store.state.skills?.cooking || 0), zw = Math.min(0.34, 0.2 + lvl * 0.015);
    let step = 0, hits = 0, zone = 0, t0 = performance.now(), raf = 0, done = false; const speed = 0.9 + Math.random() * 0.25;
    const p = this._show(`<div class="ph"><h3>${rec.icon} ${esc(rec.name)}</h3><button class="x" data-x aria-label="Close">${ICON.close}</button></div>
      <p class="pm" data-say></p><div class="cookbar"><i class="zone"></i><b class="needle"></b></div><div class="cooksteps">${STEPS.map(([i, n]) => `<span>${i} ${n}</span>`).join('')}</div>
      <div class="pbtns"><button class="btn primary" data-tap>Tap! (Space)</button></div>`, 'menu cook-panel', { onClose: () => { done = true; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); } });
    const zoneEl = p.querySelector('.zone'), needle = p.querySelector('.needle'), say = p.querySelector('[data-say]'), steps = [...p.querySelectorAll('.cooksteps span')];
    const pos = () => { const k = ((performance.now() - t0) / 1000) * speed * (1 + step * 0.25); const f = k % 2; return f < 1 ? f : 2 - f; };
    const setStep = () => { zone = 0.1 + Math.random() * (0.8 - zw); zoneEl.style.left = zone * 100 + '%'; zoneEl.style.width = zw * 100 + '%'; say.textContent = `${STEPS[step][0]} ${STEPS[step][1]}: tap when the marker is in the green.`; steps.forEach((el, i) => el.classList.toggle('now', i === step)); t0 = performance.now(); };
    const loop = () => { if (done) return; needle.style.left = pos() * 100 + '%'; raf = requestAnimationFrame(loop); };
    const tap = () => {
      if (done) return; const x = pos(), ok = x >= zone && x <= zone + zw; if (ok) hits++;
      steps[step].classList.add(ok ? 'hit' : 'miss'); this.ctx.audio?.blip(ok ? 'ok' : 'error');
      if (++step < STEPS.length) { setStep(); return; }
      done = true; cancelAnimationFrame(raf); const b0 = this.ctx.fx?.snap(), r = G.cook(store, recipeId, hits);
      setTimeout(() => { this.close();
        if (r.ok) { this.ctx.toast(`${r.quality.icon} ${r.quality.name} ${r.recipe.name}!${hits === 3 ? ' Chef\'s kiss.' : hits === 0 ? ' Edible. Mostly.' : ''}`, hits ? 'good' : 'warn'); this.ctx.player.pose?.('stir', 2.6); if (b0) this.ctx.fx.gains(b0); if (hits === 3) this.ctx.fx?.juice?.confetti?.(40); this.ctx.onCooked?.(); }
        else this.ctx.toast(r.error, 'warn'); }, 450);
    };
    const key = (e) => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); tap(); } };
    addEventListener('keydown', key, true);
    p.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) return this.close(); if (e.target.closest('[data-tap]')) tap(); });
    setStep(); loop();
  }

  /** Game day at the stadium: today's matchup, buy a ticket, watch the game quarter by quarter. */
  gameday() {
    const { store } = this.ctx; const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const render = () => {
      const st = gamedayStatus(store.state, store.now()), m = st.today;
      p.innerHTML = `<div class="ph"><h3>🏈 Game day</h3><button class="x" data-x aria-label="Close">${ICON.close}</button></div>
        ${m ? `<div class="scoreboard"><div><span>${HOME_TEAM.icon}</span><b>${esc(HOME_TEAM.city)} ${esc(HOME_TEAM.name)}</b></div><em>vs</em><div><span>${m.away.icon}</span><b>${esc(m.away.name)}</b></div></div>
          <p class="pm">${st.watched ? `Final: ${HOME_TEAM.name} ${m.home}, ${m.away.name} ${m.vis}. ${m.win ? 'What a win! 🎉' : 'Next time!'}` : st.hasTicket ? 'You have a ticket. Find your seat and cheer!' : `Home game today! Upper-bowl seats are ${fmtMoney(TICKET_PRICE)}.`}</p>
          <div class="pbtns">${st.watched ? '' : st.hasTicket ? '<button class="btn primary" data-gd="watch">📣 Watch the game</button>' : `<button class="btn primary" data-gd="buy" ${store.state.bank.balance < TICKET_PRICE ? 'disabled' : ''}>🎟️ Buy a ticket · ${fmtMoney(TICKET_PRICE)}</button>`}<button class="btn" data-x>Close</button></div>`
        : `<p class="pm">No home game today. The ${esc(HOME_TEAM.name)} play here every ${GAME_WEEKDAYS.map((d) => DAYS[d]).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Next game: ${st.nextIn === 1 ? 'tomorrow' : `in ${st.nextIn} days`}.</p><div class="pbtns"><button class="btn" data-x>Close</button></div>`}
        <p class="fine">${st.games ? `You've been to ${st.games} game${st.games > 1 ? 's' : ''} (${st.wins} win${st.wins === 1 ? '' : 's'}).` : 'Your first game comes with a free fan jersey.'}</p>`;
    };
    const p = this._show('', 'menu gameday'); render();
    p.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]')) return this.close();
      const a = e.target.closest('[data-gd]')?.dataset.gd;
      if (a === 'buy') { const r = buyTicket(store); if (r.ok) { this.ctx.audio?.chime?.('gain'); this.ctx.toast('🎟️ Ticket bought. Enjoy the game!', 'good'); } else this.ctx.toast(r.error, 'warn'); render(); }
      if (a === 'watch') {
        const b0 = this.ctx.fx?.snap(), r = watchGame(store); if (!r.ok) { this.ctx.toast(r.error, 'warn'); render(); return; }
        this.ctx.player.gesture('wave', WATCH_SECS);
        p.innerHTML = `<h3>📣 ${esc(HOME_TEAM.name)} vs ${esc(r.away.name)}</h3><div class="scoreboard live"><div><span>${HOME_TEAM.icon}</span><b data-h>0</b></div><em>–</em><div><span>${r.away.icon}</span><b data-v>0</b></div></div><ol class="plays"></ol>`;
        const ol = p.querySelector('.plays'), each = (WATCH_SECS * 1000) / (r.plays.length + 1);
        r.plays.forEach((line, i) => setTimeout(() => { if (this.cur === null) return; const li = document.createElement('li'); li.textContent = line; ol.appendChild(li); const nums = line.match(/(\d+)\D+(\d+)$/); if (nums) { p.querySelector('[data-h]').textContent = nums[1]; p.querySelector('[data-v]').textContent = nums[2]; } this.ctx.audio?.blip('tick'); }, each * (i + 1)));
        setTimeout(() => { this.close(); if (b0) this.ctx.fx?.gains(b0); if (r.win) { this.ctx.fx?.juice?.confetti?.(90); this.ctx.audio?.chime?.('fanfare'); }
          this.ctx.toast(`Final: ${HOME_TEAM.name} ${r.home}, ${r.away.name.split(' ').pop()} ${r.vis}. ${r.win ? 'Storm win! 🟢🎉' : 'Tough loss.'}${r.jersey ? ' You got a free fan jersey! 👕' : ''}`, r.win ? 'good' : 'info'); this.ctx.onDid?.('gameday'); }, WATCH_SECS * 1000 + 400);
      }
    });
  }
}
