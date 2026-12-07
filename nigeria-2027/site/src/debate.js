/* ======================= DEBATE HALL: live comments =======================
   Comments, replies, likes and reports under each MOTION, stored in Supabase (schema: supabase/schema.sql).
   Off until CONFIG.debate.url and .key are filled in, and only on the standalone site (index.html):
   the Claude artifact cannot reach outside servers, so there it can only link to the site. */
CONFIG.debate = {
  url: '',  // Supabase project URL, e.g. https://abcdefgh.supabase.co
  key: '',  // Supabase anon (publishable) key. Safe to publish: the database rules do the protecting.
  site: ''  // public address where comments are open, e.g. https://naijadecides.com.ng (the Claude copy links there)
};
const DEBATE = (() => {
  const on = !!(CONFIG.debate.url && CONFIG.debate.key && window.ND_STANDALONE);
  const st = { motion: null, rows: [], sort: 'top', show: 30, replyTo: null, reportOpen: null, stance: null, draft: {}, step: 'email', email: '', msg: '', busy: false, loaded: false, failed: false, counts: null, queue: null, sentAt: 0 };
  let sb = null, loading = null, me = null, signedIn = false;
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ago = iso => { const m = (Date.now() - new Date(iso)) / 6e4; return m < 1 ? 'just now' : m < 60 ? Math.floor(m) + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : new Date(iso).toLocaleDateString('en-GB', {day:'numeric', month:'short'}); };
  const STANCE = {for:['For','true'], against:['Against','false'], undecided:['Undecided','mis']};
  const REASONS = [['insult','Insult or hate'],['threat','Threat or violence'],['false','False information'],['spam','Spam'],['private','Personal details']];
  const el = () => document.getElementById('debate');
  const friendly = err => { const m = (err && (err.message || err.error_description)) || 'Something went wrong. Try again.';
    if (/expired or is invalid|otp/i.test(m)) return 'That code is wrong or has expired. Request a new one.';
    if (/rate limit|only request this after/i.test(m)) return 'Too many tries. Wait a minute, then try again.';
    if (/fetch|network/i.test(m)) return 'Could not reach the debate server. Check your connection.';
    if (/duplicate key/.test(m)) return 'Already done.';
    return m; };

  function load(){
    if (sb) return Promise.resolve(sb);
    if (!loading) loading = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = 'vendor/supabase-2.45.4.js';
      s.onload = () => { try { sb = window.supabase.createClient(CONFIG.debate.url, CONFIG.debate.key, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:false}}); res(sb); } catch (e) { rej(e); } };
      s.onerror = () => { loading = null; rej(new Error('network')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  async function whoami(){
    const { data } = await sb.auth.getSession(); signedIn = !!data.session;
    me = null; if (signedIn) { const r = await sb.rpc('my_profile'); if (!r.error && r.data && r.data[0]) me = r.data[0]; }
    st.step = signedIn ? (me ? 'post' : 'name') : (st.step === 'code' ? 'code' : 'email');
  }
  async function refresh(){ if (st.motion === '__mod') { const r = await sb.rpc('mod_queue'); st.queue = r.error ? [] : r.data; } else if (st.motion) { const r = await sb.rpc('get_thread', {p_motion: st.motion}); if (r.error) throw r.error; st.rows = r.data || []; } }
  async function counts(){ const r = await sb.rpc('motion_counts'); if (r.error) return; st.counts = Object.fromEntries((r.data || []).map(x => [x.motion, x.n])); paintCounts(); }
  function paintCounts(){ document.querySelectorAll('[data-cc]').forEach(s => { const n = st.counts && st.counts[s.dataset.cc] || 0; s.textContent = n ? `${n} comment${n === 1 ? '' : 's'}` : 'Be the first'; }); }
  function paintMod(){ const slot = document.getElementById('dmodslot'); if (slot) slot.innerHTML = me && me.is_admin ? '<button class="btn" data-dmod>Moderation queue</button>' : ''; }

  /* ---------- rendering ---------- */
  function authBox(){
    const note = '<p class="muted small">We email you a short code to sign in. Your email is never shown to anyone.</p>';
    if (st.step === 'email') return `<form class="dauth" id="demail"><b>Sign in to join the debate</b>${note}<div class="drow"><input id="dem" type="email" inputmode="email" autocomplete="email" required placeholder="you@example.com" value="${E(st.email)}" aria-label="Email address"><button class="btn pri" ${st.busy ? 'disabled' : ''}>Send code</button></div></form>`;
    if (st.step === 'code') return `<form class="dauth" id="dcode"><b>Check your email</b><p class="muted small">We sent a code to ${E(st.email)}. It can take a minute; check spam too.</p><div class="drow"><input id="dco" inputmode="numeric" autocomplete="one-time-code" required pattern="[0-9]{6,10}" maxlength="10" placeholder="Code" aria-label="Code from your email"><button class="btn pri" ${st.busy ? 'disabled' : ''}>Sign in</button></div><div class="row small"><button type="button" class="lnk" data-dresend>Send a new code</button><button type="button" class="lnk" data-drestart>Use a different email</button></div></form>`;
    if (st.step === 'name') return `<form class="dauth" id="dname"><b>Pick your username</b><p class="muted small">3 to 20 letters, numbers or underscores. It is shown on everything you post and can't be changed. Names of candidates, parties and officials are not allowed.</p><div class="drow"><input id="dun" required pattern="[A-Za-z0-9_]{3,20}" maxlength="20" autocomplete="nickname" placeholder="e.g. Ibadan_Voter" aria-label="Username"><button class="btn pri" ${st.busy ? 'disabled' : ''}>Save username</button></div><button type="button" class="lnk small" data-dsignout>Sign out</button></form>`;
    if (me && me.banned) return `<div class="dauth"><b>Your account can't post</b><p class="muted small">It was blocked for breaking the house rules.</p><button type="button" class="lnk small" data-dsignout>Sign out</button></div>`;
    return null;
  }
  function composer(parent){
    const k = parent ? 'r' + parent : 'top', v = st.draft[k] || '';
    const chips = parent ? '' : `<div class="chips dst">${Object.entries(STANCE).map(([s, [l]]) => `<button type="button" class="chip" data-dstance="${s}" aria-pressed="${st.stance === s}">${l}</button>`).join('')}</div>`;
    return `<form class="dpost" data-parent="${parent || ''}"><textarea data-dk="${k}" maxlength="1000" rows="${parent ? 2 : 3}" required placeholder="${parent ? 'Reply to this point' : 'Make your case. Argue the issue, not the person.'}">${E(v)}</textarea>${chips}<div class="row" style="justify-content:space-between"><span class="muted small">${parent ? '' : `Posting as <b>@${E(me.username)}</b> · <button type="button" class="lnk" data-dsignout>Sign out</button>`}</span><span class="row"><span class="muted small" data-dcount="${k}">${v.length}/1000</span><button class="btn pri" ${st.busy ? 'disabled' : ''}>${parent ? 'Reply' : 'Post'}</button></span></div></form>`;
  }
  function comment(c, replies){
    const admin = me && me.is_admin, gone = c.body == null;
    const head = gone ? `<div class="cm-h"><span class="muted small">${c.stub ? 'This comment is hidden while a moderator reviews it' : 'Comment deleted by its author'}</span></div>`
      : `<div class="cm-h"><b>@${E(c.username)}</b>${c.stance ? `<span class="vd ${STANCE[c.stance][1]}">${STANCE[c.stance][0]}</span>` : ''}<span class="muted small">${ago(c.created_at)}</span>${c.hidden ? `<span class="vd mis">${admin ? 'Hidden' : 'Hidden while a moderator reviews it'}</span>` : ''}${admin && c.reports ? `<span class="vd false">${c.reports} report${c.reports === 1 ? '' : 's'}</span>` : ''}</div>`;
    const acts = gone ? '' : `<div class="cm-a"><button data-dlike="${c.id}" aria-pressed="${!!c.liked}" aria-label="Like">♥ ${c.likes || 0}</button>${!c.parent_id && !c.hidden ? `<button data-dreply="${c.id}">Reply</button>` : ''}${!c.mine ? `<button data-dreport="${c.id}">Report</button>` : `<button data-ddel="${c.id}">Delete</button>`}${admin ? `<button data-dhide="${c.id}" data-v="${c.hidden ? 0 : 1}">${c.hidden ? 'Restore' : 'Hide'}</button>${!c.mine ? `<button data-dban="${E(c.username)}">Ban user</button>` : ''}` : ''}</div>`;
    const rep = st.reportOpen === c.id ? `<div class="cm-rep"><span class="muted small">Why are you reporting this?</span><div class="chips">${REASONS.map(([k, l]) => `<button class="chip" data-dreason="${k}" data-id="${c.id}">${l}</button>`).join('')}</div></div>` : '';
    const reply = st.replyTo === c.id ? (me && !me.banned ? composer(c.id) : `<p class="muted small">Sign in above to reply.</p>`) : '';
    return `<div class="cm${c.hidden ? ' cm-hid' : ''}" id="c${c.id}">${head}${gone ? '' : `<p class="cm-b">${E(c.body).replace(/\n/g, '<br>')}</p>`}${acts}${rep}${reply}${replies && replies.length ? `<div class="cm-r">${replies.map(r => comment(r)).join('')}</div>` : ''}</div>`;
  }
  function thread(){
    const m = MOTIONS.find(x => x.id === st.motion); if (!m) return '';
    const byId = new Map(st.rows.map(r => [r.id, r])), kids = {};
    st.rows.filter(r => r.parent_id).forEach(r => { (kids[r.parent_id] = kids[r.parent_id] || []).push(r); if (!byId.has(r.parent_id)) byId.set(r.parent_id, {id: r.parent_id, body: null, stub: true, created_at: r.created_at}); });
    Object.values(kids).forEach(a => a.sort((x, y) => new Date(x.created_at) - new Date(y.created_at)));
    const top = [...byId.values()].filter(r => !r.parent_id && (r.body != null || kids[r.id]));
    top.sort(st.sort === 'top' ? (a, b) => (b.likes || 0) + (kids[b.id] || []).length - (a.likes || 0) - (kids[a.id] || []).length || new Date(b.created_at) - new Date(a.created_at) : (a, b) => new Date(b.created_at) - new Date(a.created_at));
    const box = authBox();
    return `<div class="row"><button class="btn" data-dback>← All topics</button><span class="tag">${E(m.tag)}</span></div>
      <h2>${E(m.title)}</h2><p class="muted">${E(m.ctx)}</p>
      <div class="sides"><div class="for"><div class="eyebrow">Starter view · For</div>${m.yes.map(x => `<p>${E(x)}</p>`).join('')}</div><div class="against"><div class="eyebrow">Starter view · Against</div>${m.no.map(x => `<p>${E(x)}</p>`).join('')}</div></div>
      <p class="muted small">The two starter views are written by Naija Decides to open the debate; they are not from users. Every comment below is from a real person.</p>
      ${st.msg ? `<div class="dmsg" role="alert">${E(st.msg)}</div>` : ''}
      ${box || composer(null)}
      <div class="row" style="justify-content:space-between"><b>${top.length ? `${st.rows.filter(r => r.body != null).length} comments` : 'No comments yet'}</b><div class="chips">${[['top','Top'],['new','Newest']].map(([k, l]) => `<button class="chip" data-dsort="${k}" aria-pressed="${st.sort === k}">${l}</button>`).join('')}<button class="chip" data-drefresh>Refresh</button></div></div>
      ${!st.loaded ? '<p class="muted">Loading comments…</p>' : st.failed ? '<p class="muted">Comments could not load. <button class="lnk" data-drefresh>Try again</button></p>' : top.length ? top.slice(0, st.show).map(c => comment(c, kids[c.id])).join('') + (top.length > st.show ? '<button class="btn" data-dmore>Show more comments</button>' : '') : '<p class="muted">Start the debate: make the first argument.</p>'}`;
  }
  function modView(){
    const q = st.queue;
    return `<div class="row"><button class="btn" data-dback>← All topics</button></div><h2>Moderation queue</h2><p class="muted">Reported or hidden comments, newest first. Apply the house rules the same way to every side.</p>
      ${q == null ? '<p class="muted">Loading…</p>' : q.length ? q.map(c => `<div class="cm${c.hidden ? ' cm-hid' : ''}"><div class="cm-h"><b>@${E(c.username)}</b>${c.banned ? '<span class="vd false">Banned</span>' : ''}<span class="muted small">${E((MOTIONS.find(m => m.id === c.motion) || {}).title || c.motion)} · ${ago(c.created_at)}</span>${c.hidden ? '<span class="vd mis">Hidden</span>' : ''}<span class="vd false">${c.reports} report${c.reports === 1 ? '' : 's'}${c.reasons && c.reasons.length ? ': ' + E(c.reasons.map(r => (REASONS.find(x => x[0] === r) || [r, r])[1]).join(', ')) : ''}</span></div><p class="cm-b">${E(c.body).replace(/\n/g, '<br>')}</p><div class="cm-a"><button data-dhide="${c.id}" data-v="${c.hidden ? 0 : 1}">${c.hidden ? 'Restore (clears reports)' : 'Hide'}</button><button data-dban="${E(c.username)}" data-v="${c.banned ? 0 : 1}">${c.banned ? 'Unban user' : 'Ban user'}</button><button data-dgo="${E(c.motion)}">Open topic</button></div></div>`).join('') : '<p class="muted">Nothing to review.</p>'}`;
  }
  function draw(){ const box = el(); if (!box) return; box.innerHTML = st.motion === '__mod' ? modView() : thread(); }

  /* ---------- actions ---------- */
  async function run(fn, after){ if (st.busy) return; st.busy = true; st.msg = ''; try { await fn(); after && after(); } catch (e) { st.msg = friendly(e); } st.busy = false; try { await refresh(); } catch (e) {} draw(); }
  const must = r => { if (r && r.error) throw r.error; return r; };
  function bind(box){
    box.oninput = e => { const t = e.target.closest('textarea[data-dk]'); if (!t) return; st.draft[t.dataset.dk] = t.value; const c = box.querySelector(`[data-dcount="${t.dataset.dk}"]`); if (c) c.textContent = t.value.length + '/1000'; };
    box.onsubmit = e => { e.preventDefault(); const f = e.target;
      if (f.id === 'demail') { st.email = f.querySelector('#dem').value.trim(); run(async () => { must(await sb.auth.signInWithOtp({email: st.email, options: {shouldCreateUser: true}})); st.step = 'code'; st.sentAt = Date.now(); }); }
      else if (f.id === 'dcode') { const code = f.querySelector('#dco').value.trim(); run(async () => { must(await sb.auth.verifyOtp({email: st.email, token: code, type: 'email'})); await whoami(); }); }
      else if (f.id === 'dname') { const u = f.querySelector('#dun').value.trim(); run(async () => { must(await sb.rpc('set_username', {p_username: u})); await whoami(); toast('Welcome, @' + u); }); }
      else if (f.classList.contains('dpost')) { const parent = f.dataset.parent ? +f.dataset.parent : null, k = parent ? 'r' + parent : 'top', body = (st.draft[k] || '').trim(); if (body.length < 2) { st.msg = 'Write a little more before you post.'; draw(); return; }
        run(async () => { must(await sb.from('comments').insert({motion: st.motion, body, stance: parent ? null : st.stance, parent_id: parent})); delete st.draft[k]; st.replyTo = null; if (!parent) st.sort = 'new'; }, () => { toast(parent ? 'Reply posted' : 'Comment posted'); counts(); }); }
    };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if ('dback' in d) { st.motion = null; st.msg = ''; route(); window.scrollTo(0, 0); return; }
      if ('dgo' in d) { open(d.dgo); return; }
      if ('dsort' in d) { st.sort = d.dsort; st.show = 30; draw(); return; }
      if ('dmore' in d) { st.show += 30; draw(); return; }
      if ('drefresh' in d) { run(async () => {}); return; }
      if ('dstance' in d) { st.stance = st.stance === d.dstance ? null : d.dstance; draw(); return; }
      if ('drestart' in d) { st.step = 'email'; st.msg = ''; draw(); return; }
      if ('dresend' in d) { if (Date.now() - st.sentAt < 60000) { st.msg = 'Wait a minute before asking for another code.'; draw(); return; } run(async () => { must(await sb.auth.signInWithOtp({email: st.email, options: {shouldCreateUser: true}})); st.sentAt = Date.now(); toast('New code sent'); }); return; }
      if ('dsignout' in d) { run(async () => { await sb.auth.signOut(); me = null; signedIn = false; st.step = 'email'; paintMod(); }); return; }
      if (!me && (d.dlike || d.dreport || d.dreply)) { st.msg = 'Sign in above to like, reply or report.'; draw(); el().scrollIntoView({behavior:'smooth', block:'start'}); return; }
      if (d.dlike) { const c = st.rows.find(r => r.id === +d.dlike); if (!c) return; run(async () => { must(c.liked ? await sb.from('likes').delete().eq('comment_id', c.id) : await sb.from('likes').insert({comment_id: c.id})); }); return; }
      if (d.dreply) { st.replyTo = st.replyTo === +d.dreply ? null : +d.dreply; st.reportOpen = null; draw(); const t = box.querySelector(`textarea[data-dk="r${d.dreply}"]`); t && t.focus(); return; }
      if (d.dreport) { st.reportOpen = st.reportOpen === +d.dreport ? null : +d.dreport; st.replyTo = null; draw(); return; }
      if (d.dreason) { const id = +d.id; run(async () => { must(await sb.from('reports').insert({comment_id: id, reason: d.dreason})); st.reportOpen = null; }, () => toast('Thanks. A moderator will review it.')); return; }
      if (d.ddel) { if (!confirm('Delete your comment? This can\'t be undone.')) return; run(async () => { must(await sb.from('comments').update({deleted: true}).eq('id', +d.ddel)); }, () => counts()); return; }
      if (d.dhide) { run(async () => { must(await sb.rpc('mod_hide', {p_id: +d.dhide, p_hidden: d.v === '1'})); }, () => counts()); return; }
      if (d.dban) { const ban = d.v !== '0'; if (!confirm(`${ban ? 'Ban' : 'Unban'} @${d.dban}?${ban ? ' All their comments will be hidden.' : ''}`)) return; run(async () => { must(await sb.rpc('mod_ban', {p_username: d.dban, p_banned: ban})); }, () => counts()); return; }
    };
  }
  async function mount(){
    if (!on) return;
    try { await load(); } catch (e) { st.failed = true; st.loaded = true; draw(); return; }
    if (!st.counts) { try { await whoami(); } catch (e) {} counts(); } else paintCounts();
    paintMod();
    const box = el(); if (!box) return; bind(box); draw();
    try { await refresh(); st.failed = false; } catch (e) { st.failed = true; }
    st.loaded = true; draw();
  }
  function open(id){ st.motion = id; st.rows = []; st.queue = null; st.loaded = false; st.failed = false; st.msg = ''; st.replyTo = null; st.reportOpen = null; st.show = 30; const side = store.get('sides', {})[id]; st.stance = side === 'yes' ? 'for' : side === 'no' ? 'against' : side === 'unsure' ? 'undecided' : null; route(); window.scrollTo(0, 0); }
  return {
    on, mount, open,
    current: () => on && st.motion,
    openMod: () => open('__mod'),
    cardButton: id => on ? `<button class="btn dbtn" data-debate="${id}">Open the debate <span class="muted small" data-cc="${id}"></span></button>` : '',
    header: () => on ? '<span id="dmodslot"></span>' : (!window.ND_STANDALONE && CONFIG.debate.site ? `<a class="btn pri" href="${E(CONFIG.debate.site)}/#community" target="_blank" rel="noopener">Comments are open at ${E(CONFIG.debate.site.replace(/^https?:\/\//, ''))}</a>` : '')
  };
})();
