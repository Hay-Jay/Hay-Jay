/* Content for the Naija 2027 videos.
   Edit the words/numbers here, then re-render with:  node render.mjs
   Every number has a source listed on the video's last scene and in README.md.
   Put your TikTok / IG handle here so it shows on every frame: */
window.HANDLE = 'Naija Decides · #Nigeria2027';

/* Narrator voice (Microsoft Edge neural TTS). Nigerian English options:
   'en-NG-AbeoNeural' (male) or 'en-NG-EzinneNeural' (female). */
window.VOICE = { name: 'en-NG-AbeoNeural', rate: '+10%' };
// voice:'eleven' = ElevenLabs narration made beforehand (voice: Olakunle, id 8P18CIVcRlwP98FOjZDm, model eleven_v4) and saved as vo/<id>/NN.mp3.
// Named voices a video (voice:'abeo') or a single narration line ([mood, text, 'andrew']) can pick.
window.VOICES = {
  abeo:   { name: 'en-NG-AbeoNeural', rate: '-6%', pitch: -3 },
  andrew: { name: 'en-US-AndrewMultilingualNeural', rate: '+0%', pitch: 0, pitchScale: 0.5 },
};

const IMG = {
  // Every candidate is shown the same way (initials, no photo) to keep the videos neutral.
  // To use photos, add a freely licensed one for EACH candidate and set all three paths.
  tinubu: '',
  atiku: '',
  obi: '',
};

const hbar = (label, value, w, color, t) => `
  <div class="hbar a" data-a="up" data-t="${t}">
    <div class="lab"><span>${label}</span><b>${value}</b></div>
    <div class="track"><div class="fill a" data-a="bar" data-t="${t + .15}" data-w="${w}" style="background:${color}"></div></div>
  </div>`;

const people = (n, t) => `<div class="people a" data-a="people" data-t="${t}" data-n="${n}">${'<i></i>'.repeat(100)}</div>`;

const cand = (img, initials, name, party, color, meta, t, star) => `
  <div class="cand a ${star ? 'star' : ''}" data-a="left" data-t="${t}" style="--c:${color}">
    <div class="ph"${img ? ` style="background-image:url('${img}')"` : ''}>${img ? '' : initials}</div>
    <div><div class="nm">${name}</div><div class="meta"><span class="party">${party}</span>${meta}</div></div>
  </div>`;

const profile = (initials, name, party, color, facts) => ({
  dur: 5.6,
  html: `
    <div class="row a" data-a="up" style="align-items:center;gap:36px">
      <div class="cand" style="--c:${color};padding:0;border:0;background:none"><div class="ph" style="width:220px;height:220px;font-size:96px">${initials}</div></div>
      <div><span class="pill" style="background:${color};color:#021;border-color:transparent">${party}</span><div class="h2" style="margin-top:18px">${name}</div></div>
    </div>
    <div class="gap"></div>
    ${facts.map(([k, v, note], i) => `<div class="card a" data-a="left" data-t="${.4 + i * .3}" style="margin-bottom:22px"><div class="small">${k}</div><div class="h3">${v}</div>${note ? `<div class="sub" style="margin-top:6px">${note}</div>` : ''}</div>`).join('')}`,
});

/* A real article clipping (made by clip.mjs) shown as a paper cutout with an animated highlighter. */
const fmtDate = d => { if (!d || d.length < 7) return d || ''; const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; const [y, mo, da] = d.split('-'); return (da ? +da + ' ' : '') + m[+mo - 1] + ' ' + y; };
const marksHtml = (c, t) => c.marks.map((m, i) => `<div class="hlw" style="left:${m.x * 100}%;top:${(m.y * 100) - .4}%;width:${m.w * 100}%;height:${(m.h * 100) + .8}%"><i class="a" data-a="bar" data-t="${t + i * .28}" data-d=".45" data-w="100"></i></div>`).join('');
const receipt = (id, { kind = 'real', label, t = .3, stamp, stampCls = '', tall, note } = {}) => {
  const c = (window.CLIPS || {})[id];
  if (!c) return `<div class="card"><div class="body">[missing clipping: ${id}. Run node clip.mjs]</div></div>`;
  const onHead = c.marksOn === 'head';
  return `
    <div class="a" data-a="up" data-t="${t - .2}"><span class="srcpill ${kind === 'prom' || stampCls === 'green' ? 'prom' : 'real'}">${label || (kind === 'prom' ? 'Promised' : 'Reality')} <span>${c.outlet} · ${fmtDate(c.date)}</span></span></div>
    <div class="rcpt">
      <div class="paper head ${tall || onHead ? 'tall' : ''} a" data-a="up" data-t="${t}"><img src="assets/clips/${id}-head.png" alt="">${onHead ? marksHtml(c, t + .8) : ''}</div>
      ${onHead ? '' : `<div class="paper quote a" data-a="right" data-t="${t + .5}"><img src="assets/clips/${id}-quote.png" alt="">${marksHtml(c, t + 1.1)}</div>`}
    </div>
    ${stamp ? `<div class="verdict"><div class="h3 a" data-a="up" data-t="${t + 2}">${note || ''}</div><div class="a" data-a="stamp" data-t="${t + 2.4}"><span class="stamp ${stampCls}">${stamp}</span></div></div>` : ''}`;
};
const promiseCard = (text, src) => `
  <div class="a" data-a="up" data-t=".1"><span class="srcpill prom">Promised <span>${src}</span></span></div>
  <div class="gap"></div>
  <div class="h2 a" data-a="up" data-t=".3">“${text}”</div>`;

const claimCard = (text, who, label = 'Claim') => `
  <div class="a" data-a="up" data-t=".1"><span class="srcpill">${label} <span>${who}</span></span></div>
  <div class="gap"></div>
  <div class="h2 a" data-a="up" data-t=".3" style="font-size:88px">“${text}”</div>`;

const trio = (kicker, rows) => ({
  dur: 6.5,
  html: `
    <div class="kicker a" data-a="up">${kicker}</div>
    <div class="cands">${rows.map(([name, party, color, text], i) => `
      <div class="cand a" data-a="left" data-t="${.3 + i * .45}" style="--c:${color}">
        <div class="ph" style="width:130px;height:130px;font-size:56px">${name.split(' ').map(w => w[0]).join('')}</div>
        <div><div class="meta" style="margin:0 0 6px"><span class="party">${party}</span>${name}</div><div class="h3" style="font-size:58px">${text}</div></div>
      </div>`).join('')}
    </div>`,
});

const sources = (items) => ({
  dur: 3.2,
  html: `
    <div class="kicker a" data-a="up">Sources · check the facts</div>
    <ul class="srcs">${items.map((s, i) => `<li class="a" data-a="up" data-t="${.12 + i * .1}">${s}</li>`).join('')}</ul>
    <div class="gap"></div>
    <div class="body a" data-a="up" data-t="${.2 + items.length * .1}">Share this. <span class="hl">Facts travel when you send them.</span></div>`,
});

const footage = (name, n, off = 0, rate = 1, credit = '') => `<div class="seq" data-src="assets/footage/${name}/" data-n="${n}" data-off="${off}" data-rate="${rate}"><img alt=""></div><div class="foot-shade"></div>${credit ? `<div class="credit">${credit}</div>` : ''}`;
const ABJ = 'Abuja · Footage: Abuja Drone Boys / Pexels', LAG = 'Lagos · Footage: Aduragbemi Akinboye / Pexels';
/* All 18 presidential candidates, alphabetical, for neutral group shots. */
const FACES18 = ['abbas','adebayo','adebisi','adenuga','agada','atiku','duke','kyusuf','makinde','nkem','nwanyanwu','obi','okereke','okwori','omo-aje','onor','sowore','tinubu'].map(k => `<i style="background-image:url('site/photos/${k}.jpg')"></i>`).join('');
/* Photo background for videos defined above photoBg. */
const photoBgE = (img, pos = 'center') => `<div class="dyk-bg a" data-a="zoom" style="background-image:url('${img}');background-position:${pos}"></div>`;
window.VIDEOS = [
  /* ------------------------------------------------------------------ */
  {
    id: 'countdown',
    title: '1 · Nigeria 2027: what you need to know',
    caption: 'Nigeria votes on 16 January 2027. 103 million registered voters. Three big names. In 2023 only 26.7% of us showed up. Not this time. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #INEC #PVC #Election',
    scenes: [
      { dur: 4, html: `
        <div class="kicker a" data-a="up">Nigeria decides</div>
        <div class="mega a" data-a="pop" data-t=".15">JAN 16</div>
        <div class="h2 a hl" data-a="up" data-t=".45">2027</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t=".8">Presidential &amp; National Assembly elections</div>
        <div class="gap-s"></div>
        <div class="sub a" data-a="up" data-t="1.1">Governorship &amp; State Assembly: <b style="color:#fff">Feb 6, 2027</b></div>
        <div class="gap"></div>
        <div class="a" data-a="pop" data-t="1.6"><span class="pill"><span class="count a hl" data-a="count" data-t="1.6" data-to="74">74</span> days to go · as of 3 Nov 2026</span></div>` },
      { dur: 5, html: `
        <div class="kicker a" data-a="up">Registered voters</div>
        <div class="big a" data-a="count" data-t=".1" data-to="103.4" data-dec="1" data-suf="M">103.4M</div>
        <div class="body a" data-a="up" data-t=".6">Nigerians on INEC's voter register</div>
        <div class="gap-l"></div>
        <div class="small a" data-a="up" data-t="1">Biggest states</div>
        ${hbar('Lagos', '7.49M', 100, 'var(--green)', 1.2)}
        ${hbar('Kano', '6.57M', 87.7, 'var(--green)', 1.45)}
        ${hbar('Kaduna', '4.66M', 62.3, 'var(--green)', 1.7)}` },
      { dur: 6, html: `
        <div class="kicker a" data-a="up">The big three</div>
        <div class="h2 a" data-a="up" data-t=".1">Who's on<br>the ballot</div>
        <div class="gap"></div>
        <div class="cands">
          ${cand(IMG.tinubu, 'BT', 'Bola Tinubu', 'APC', 'var(--apc)', 'Incumbent · VP: Kashim Shettima', .5)}
          ${cand(IMG.atiku, 'AA', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'Running mate: Rotimi Amaechi', .8)}
          ${cand(IMG.obi, 'PO', 'Peter Obi', 'NDC', 'var(--ndc)', 'Running mate: Rabiu Kwankwaso', 1.1)}
        </div>
        <div class="small a" data-a="up" data-t="1.6" style="margin-top:28px">+ other parties' candidates on the INEC list</div>` },
      { dur: 5, mood: 'red', html: `
        <div class="kicker a red" data-a="up">2023 turnout</div>
        <div class="ringwrap a" data-a="pop" data-t=".1">
          <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="22"/>
          <circle class="a" data-a="ring" data-t=".3" data-p="26.7" cx="100" cy="100" r="86" fill="none" stroke="#ff5a4e" stroke-width="22" stroke-linecap="round"/></svg>
          <div class="c"><div class="big a" data-a="count" data-t=".3" data-to="26.7" data-dec="1" data-suf="%">26.7%</div><div class="small">of registered voters voted</div></div>
        </div>
        <div class="gap"></div>
        <div class="h3 a" data-a="up" data-t="1.4">Nearly <span class="mark-red">7 in 10</span><br>stayed home.</div>` },
      { dur: 5, html: `
        <div class="kicker a" data-a="up">Your move</div>
        <div class="check a" data-a="left" data-t=".1"><div class="n">1</div><div class="t">Collect your PVC</div></div>
        <div class="check a" data-a="left" data-t=".4"><div class="n">2</div><div class="t">Know your polling unit</div></div>
        <div class="check a" data-a="left" data-t=".7"><div class="n">3</div><div class="t">Vote on Jan 16</div></div>
        <div class="check a" data-a="left" data-t="1"><div class="n">4</div><div class="t">Stay till it's counted</div></div>
        <div class="gap"></div>
        <div class="h2 a hl" data-a="pop" data-t="1.6">Show up.</div>` },
      sources([
        '<b>INEC</b> revised timetable, Feb 2026 (Jan 16 / Feb 6)',
        '<b>INEC</b>, 6 Oct 2026 (via TVC News): 103,428,715 voters, state totals',
        '<b>INEC</b> candidate list · Wikipedia: 2027 Nigerian general election',
        '<b>INEC</b> 2023 results: 24.97M votes of 93.47M registered',
      ]),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'your-money',
    voice: 'eleven',
    title: 'Your money: May 2023 vs now',
    caption: 'Petrol: ₦184 → about ₦1,100. Dollar: about ₦460 → ₦1,405. Inflation down 6 months in a row, but food still up almost 18%. Poverty: 56% → 63% (World Bank). What happened to your money since May 2023, and what changed this year. 🇳🇬 Prices don\'t vote. You do: Saturday 16 January. Which number hits you hardest? Sources: S&P Global, WithinNigeria, Legit, Nairametrics, NBS via Daily Trust, World Bank via Nairametrics, Presidency via allAfrica. Footage: Aduragbemi Akinboye, Abuja Drone Boys (Pexels). Compare the candidates\' plans on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #CostOfLiving #Naira #Fuel',
    scenes: [
      { dur: 6, cap: true, cls: 'capd', html: `
        ${footage('lagos', 624, 15, .7, LAG)}
        <div class="kicker a" data-a="up">Petrol in Lagos · per litre</div>
        <div class="dyk-vs">
          <div class="dyk-row sm a" data-a="left" data-t="4.3"><div class="dyk-n"><span class="a" data-a="count" data-to="184" data-pre="₦" data-t="4.3"></span></div><div class="body">before<br>May 2023</div></div>
          <div class="dyk-row sm a" data-a="left" data-t="7.75"><div class="dyk-n red"><span class="a" data-a="count" data-to="1100" data-pre="~₦" data-t="7.75"></span></div><div class="body">December<br>2026</div></div>
        </div>
        <div class="gap"></div>
        <div class="h2 a" data-a="up" data-t="9.85">What happened to <span class="mark">your money?</span></div>
        <div class="gap-s"></div>
        <div class="a" data-a="stamp" data-t="11.75"><span class="stamp amber">4 numbers</span></div>` },
      { dur: 6, cap: true, cls: 'capd', mood: 'red', html: `
        <div class="kicker a" data-a="up">01 · Petrol, per litre · Lagos</div>
        <div class="cmp" style="height:520px">
          <div class="col"><div class="val a" data-a="count" data-t="4.15" data-to="184" data-pre="₦">₦184</div><div class="pillar a" data-a="pillar" data-t="4.15" data-h="16" style="background:rgba(255,255,255,.35)"></div><div class="when">Before May 2023</div></div>
          <div class="col"><div class="val a red" data-a="count" data-t="6.4" data-to="1149" data-pre="₦">₦1,149</div><div class="pillar a" data-a="pillar" data-t="6.4" data-h="100" style="background:var(--red)"></div><div class="when">NNPC · mid-Dec 2026</div></div>
        </div>
        <div class="gap-s"></div>
        <div class="a" data-a="stamp" data-t="7.2"><span class="stamp">About 6×</span></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t="8.55"><div class="small">Since late November</div><div class="h3 green">Prices falling ↓</div></div>` },
      { dur: 6, cap: true, cls: 'capd', mood: 'red', html: `
        <div class="kicker a" data-a="up">02 · Naira per US dollar</div>
        <div class="row">
          <div class="card a" data-a="up" data-t="2.9" style="flex:1"><div class="small">May 2023</div><div class="h2">~₦460</div></div>
          <div class="card a" data-a="up" data-t="8.55" style="flex:1;border-color:var(--red)"><div class="small">15 Dec 2026</div><div class="h2 red">₦1,405</div></div>
        </div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t="12.9">Your naira now buys about</div>
        <div class="mega a red" data-a="pop" data-t="14.4">⅓</div>
        <div class="h3 a" data-a="up" data-t="14.9">of the dollars it used to.</div>
        <div class="gap"></div>
        <div class="card a" data-a="left" data-t="16.6"><div class="small">This year</div><div class="h3">₦1,431 on 2 Jan → ₦1,405 on 15 Dec</div></div>` },
      { dur: 6, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">03 · Inflation, November 2026</div>
        <div class="body a" data-a="up" data-t="2.45">Headline inflation</div>
        <div class="h1 a" data-a="count" data-t="5.6" data-to="13.92" data-dec="2" data-suf="%">13.92%</div>
        <div class="gap-s"></div>
        <div class="a" data-a="stamp" data-t="4.2"><span class="stamp green">6th fall in a row</span></div>
        <div class="gap-l"></div>
        <div class="body a" data-a="up" data-t="8.45">…but food inflation</div>
        <div class="mega a red" data-a="count" data-t="9.9" data-to="17.94" data-dec="2" data-suf="%">17.94%</div>
        <div class="gap-s"></div>
        <div class="sub a" data-a="up" data-t="12.1">Slower rises are not lower prices.</div>` },
      { dur: 6, cap: true, cls: 'capd', mood: 'red', html: `
        <div class="kicker a" data-a="up">04 · Nigerians in poverty</div>
        <div class="row" style="align-items:baseline;gap:40px">
          <div class="a" data-a="up" data-t="11.5"><div class="small">2023</div><div class="h2">56%</div></div>
          <div class="a" data-a="up" data-t="3.85"><div class="small">2025</div><div class="big red">63%</div></div>
        </div>
        ${people(63, 4.1)}
        <div class="gap-s"></div>
        <div class="body a" data-a="up" data-t="8.1">About <span class="mark-red">140 million</span> people</div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t="14.1"><div class="small">The government, on the bank's Oct 2026 update</div><div class="h3">“Poverty has stabilised”</div></div>` },
      { dur: 6, cap: true, cls: 'capd', html: `
        ${footage('abuja', 438, 20, .6, ABJ)}
        <div class="kicker a" data-a="up">Two sides</div>
        <div class="card a" data-a="left" data-t=".3"><div class="small">The government</div><div class="h3">Ending the subsidy and floating the naira were needed to fix the economy</div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t="5.9"><div class="small">Critics</div><div class="h3">Ordinary people paid the price</div></div>
        <div class="gap"></div>
        <div class="h2 a" data-a="up" data-t="9.45">Who has the better plan <span class="mark">for your money?</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${footage('lagos', 624, 30, 1, LAG)}
        <div class="h1 a" data-a="up" data-t=".2">Prices<br>don't vote.</div>
        <div class="gap"></div>
        <div class="mega a hl" data-a="pop" data-t="2.25">You do.</div>
        <div class="gap-l"></div>
        <div class="a" data-a="stamp" data-t="3.7"><span class="stamp green">Vote · 16 Jan</span></div>` },
      sources([
        '<b>Petrol:</b> ₦184/litre in Lagos before the 31 May 2023 increase (S&P Global, 31 May 2023) · NNPC Lagos ₦1,149, 15 Dec 2026 (WithinNigeria) · cuts by Dangote and MRS from 21 Nov 2026 (Legit)',
        '<b>Naira:</b> official rate about ₦460/$ in May 2023 (official window; Reuters via Al Jazeera, KPMG) · ₦1,431/$ on 2 Jan 2026 and ₦1,405/$ at the 15 Dec 2026 close (Nairametrics)',
        '<b>Inflation:</b> NBS CPI for November 2026, released 15 Dec 2026: headline 13.92%, food 17.94% (via Daily Trust, Legit)',
        '<b>Poverty:</b> World Bank Nigeria Development Update, Apr 2026: 56% (2023), 63% (2025), about 140 million (via Nairametrics, Guardian) · Presidency on the Oct 2026 update (via allAfrica, 12 Oct 2026)',
        'Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
      ]),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'rewind-2023',
    voice: 'eleven',
    title: '2023 rewind: the votes that never came',
    caption: 'In 2023, 68.5 million registered Nigerians did not vote. First and second place were 1.8 million votes apart: less than 3% of the people who stayed home. 2027 is a new race: 18 candidates, 100.7 million registered voters. Collect your PVC at your INEC local government office by 31 Dec, then vote on 16 January. Sources: INEC 2023 declared results; INEC final register via Daily Trust (Dec 2026). Full facts on Naija Decides: link in bio. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #Election2023 #PVC #INEC',
    scenes: [
      { dur: 4, cap: true, cls: 'capd', html: `
        ${footage('lagos', 624, 4, .7, LAG)}
        <div class="kicker a red" data-a="up">2023 presidential election</div>
        <div class="dyk-num red a" data-a="count" data-to="68.5" data-dec="1" data-suf="M" data-t="1.3"></div>
        <div class="h2 a" data-a="up" data-t="3.4">registered Nigerians<br><span class="mark">did not vote</span></div>
        <div class="dyk-vs">
          <div class="dyk-row sm a" data-a="left" data-t="6.6"><div class="dyk-n"><span class="a" data-a="count" data-to="24.97" data-dec="2" data-t="6.7" data-suf="M"></span></div><div class="body">turned up</div></div>
          <div class="dyk-bar"><i class="a" data-a="bar" data-w="26.7" data-t="6.9"></i></div>
          <div class="dyk-row sm a" data-a="left" data-t="8.2"><div class="dyk-n"><span class="a" data-a="count" data-to="93.47" data-dec="2" data-t="8.3" data-suf="M"></span></div><div class="body">registered</div></div>
          <div class="dyk-bar"><i class="a" data-a="bar" data-w="100" data-t="8.5"></i></div>
        </div>` },
      { dur: 7, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">The official result · INEC</div>
        <div class="gap-s"></div>
        ${hbar('Bola Tinubu · APC', '8.79M · 36.6%', 100, 'var(--apc)', 2.1)}
        ${hbar('Atiku Abubakar · PDP', '6.98M · 29.1%', 79.4, 'var(--adc)', 5.5)}
        ${hbar('Peter Obi · LP', '6.10M · 25.4%', 69.4, 'var(--ndc)', 8.0)}
        ${hbar('Rabiu Kwankwaso · NNPP', '1.50M · 6.2%', 17, 'var(--nnpp)', 10.1)}
        ${hbar('14 other candidates', '0.65M · 2.7%', 7.4, 'rgba(255,255,255,.45)', 11.2)}
        <div class="gap"></div>
        <div class="kicker a" data-a="up" data-t="12.6">States won</div>
        <div class="rw-states">
          <div class="card a" data-a="pop" data-t="12.8"><div class="h3">12</div><div class="small">Tinubu</div></div>
          <div class="card a" data-a="pop" data-t="13.4"><div class="h3">12</div><div class="small">Atiku</div></div>
          <div class="card a" data-a="pop" data-t="15.8"><div class="h3">11 + FCT</div><div class="small">Obi</div></div>
          <div class="card a" data-a="pop" data-t="18.1"><div class="h3">1</div><div class="small">Kwankwaso</div></div>
        </div>` },
      { dur: 6, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">Do the maths</div>
        <div class="body a" data-a="up" data-t="1.9">Gap between 1st and 2nd place</div>
        <div class="big a" data-a="count" data-t="2.1" data-to="1.81" data-dec="2" data-suf="M">1.81M</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t="5.9">Registered voters who stayed home</div>
        <div class="big a red" data-a="count" data-t="6.1" data-to="68.5" data-dec="1" data-suf="M">68.5M</div>
        <div class="gap"></div>
        <div class="a" data-a="stamp" data-t="6.9"><span class="stamp amber">Less than 3%</span></div>` },
      { dur: 6, cap: true, cls: 'capd', html: `
        ${footage('abuja', 438, 2, .6, ABJ)}
        <div class="kicker a" data-a="up">2027 is a new race</div>
        <div class="h2 a" data-a="up" data-t="2.8"><span class="mark">18</span> candidates on the ballot</div>
        <div class="faces18 a" data-a="pop" data-t="3.1">${FACES18}</div>
        <div class="gap-s"></div>
        <div class="dyk-row sm a" data-a="left" data-t="7.3"><div class="dyk-n"><span class="a" data-a="count" data-to="100.7" data-dec="1" data-t="7.4" data-suf="M"></span></div><div class="body">registered<br>voters</div></div>
        <div class="gap-s"></div>
        <div class="h3 a" data-a="up" data-t="10.6">2023 results don't carry over. <span class="mark">Turnout decides.</span></div>` },
      { dur: 6, cap: true, cls: 'capd', html: `
        ${footage('lagos', 624, 12, 1, LAG)}
        <div class="h1 a" data-a="up" data-t=".2">Don't let<br>68.5 million<br>stay home <span class="mark">again.</span></div>
        <div class="gap"></div>
        <div class="card a" data-a="left" data-t="4.0"><div class="small">Collect your PVC by 31 Dec</div><div class="h3">Your INEC local government office</div></div>
        <div class="gap-s"></div>
        <div class="a" data-a="stamp" data-t="9.7"><span class="stamp green">Vote · 16 January</span></div>` },
      sources([
        '<b>INEC</b> declared results, 1 March 2023: 93,469,008 registered · 24,965,218 votes cast · 24,025,940 valid',
        '<b>Tinubu</b> 8,794,726 · <b>Atiku</b> 6,984,520 · <b>Obi</b> 6,101,533 · <b>Kwankwaso</b> 1,496,687 · 14 others 648,474',
        '<b>INEC</b> final 2027 register, 15 Dec 2026 (via <b>Daily Trust</b>): 100,679,324 registered voters',
        '<b>INEC</b>: 18 presidential candidates for 16 January 2027',
        'Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
      ]),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'know-the-candidates',
    title: '4 · Know the candidates',
    caption: 'Three leading tickets for 16 January 2027: their records, side by side. Compare them, ask hard questions, then choose for yourself. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #KnowYourCandidates #INEC',
    scenes: [
      { dur: 4, html: `
        <div class="kicker a" data-a="up">Before you vote</div>
        <div class="h1 a" data-a="up" data-t=".1">Know the<br><span class="mark">candidates</span></div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t=".8">Three leading tickets. The same questions for all of them.</div>
        <div class="sub a" data-a="up" data-t="1.1">Listed by their 2023 vote totals.</div>` },
      profile('BT', 'Bola Tinubu', 'APC', 'var(--apc)', [
        ['President', 'since May 2023'],
        ['Governor of Lagos', '1999 – 2007'],
        ['Running mate', 'Kashim Shettima', 'Vice President, former Borno governor'],
      ]),
      profile('AA', 'Atiku Abubakar', 'ADC', 'var(--adc)', [
        ['Vice President', '1999 – 2007'],
        ['PDP presidential candidate', '2019 and 2023'],
        ['Running mate', 'Rotimi Amaechi', 'Former Rivers governor and transport minister'],
      ]),
      profile('PO', 'Peter Obi', 'NDC', 'var(--ndc)', [
        ['Governor of Anambra', '2006 – 2014'],
        ['Labour Party presidential candidate', '2023'],
        ['Running mate', 'Rabiu Kwankwaso', 'Former Kano governor, 2023 NNPP candidate'],
      ]),
      { dur: 6, mood: 'red', html: `
        <div class="kicker a red" data-a="up">Why we need change</div>
        <div class="card a" data-a="left" data-t=".2"><div class="row" style="justify-content:space-between;align-items:center"><div class="body">Poverty</div><div class="h3 red">56% → 63%</div></div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t=".5"><div class="row" style="justify-content:space-between;align-items:center"><div class="body">Petrol / litre</div><div class="h3 red">₦185 → ₦1,335</div></div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t=".8"><div class="row" style="justify-content:space-between;align-items:center"><div class="body">₦ per $1</div><div class="h3 red">₦461 → ₦1,350</div></div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t="1.1"><div class="row" style="justify-content:space-between;align-items:center"><div class="body">Food inflation</div><div class="h3 red">19.6%</div></div></div>
        <div class="gap"></div>
        <div class="h3 a" data-a="up" data-t="1.8">Ask every candidate: <span class="mark">what is your plan?</span></div>` },
      { dur: 4.4, html: `
        <div class="kicker a" data-a="up">16 January 2027</div>
        <div class="h1 a" data-a="up" data-t=".1">Compare.<br>Question.</div>
        <div class="h1 a hl" data-a="pop" data-t=".7">Choose for yourself.</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t="1.3">Then vote, and protect your vote.</div>` },
      sources([
        '<b>INEC</b> nomination publication, Aug 2026 (tickets and parties)',
        '<b>Wikipedia:</b> Bola Tinubu · Atiku Abubakar · Peter Obi (offices held)',
        '<b>World Bank</b> Apr 2026 · <b>NBS</b> CPI Sept 2026',
      ]),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'protect-your-vote',
    voice: 'eleven',
    title: '5 things to do before 16 January',
    caption: 'You can queue for hours on 16 January and still not vote. 🇳🇬 Sort these 5 out first:\n\n1️⃣ Collect your PVC yourself, at your INEC local government office (in the FCT, your area council office), by Thursday 31 December. Not on public holidays.\n2️⃣ Find your polling unit: cvr.inecnigeria.org/pu\n3️⃣ Go early.\n4️⃣ Stay for the count.\n5️⃣ Check your unit\'s result on IReV.\n\nWhich of these have you done already? Tell us 👇\n\nSources: INEC notices via Punch and Daily Trust (Dec 2026); INEC final register via Daily Trust, 16 Dec 2026. Full facts on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #PVC #INEC #IReV',
    scenes: [
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="a" data-a="zoom" style="width:100%;height:520px;border-radius:30px;background:url('site/news/n577.jpg') 30% center/cover;box-shadow:0 20px 60px rgba(0,0,0,.5)"></div>
        <div class="small a" data-a="up" style="margin-top:10px">Photo: Channels</div>
        <div class="gap-s"></div>
        <div class="h1 a" data-a="up" data-t=".1" style="font-size:124px">Queue for hours</div>
        <div class="h1 a" data-a="up" data-t="3.3" style="font-size:124px"><span class="mark">and not vote?</span></div>
        <div class="gap-s"></div>
        <div class="h3 a" data-a="up" data-t="5.1">5 things so that’s <span class="hl">not you</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${photoBgE('site/news/n323.jpg')}
        <div class="dyk-shade"></div>
        <div class="step a" data-a="left"><b>1</b><span>Your voter card</span></div>
        <div class="gap-s"></div>
        <div class="h2 a" data-a="up" data-t="3.6">No PVC,<br><span class="mark">no vote</span></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t="5.9"><div class="small">Collect it yourself</div><div class="h3">Your INEC local government office</div><div class="sub" style="margin-top:6px">FCT: your area council office</div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="pop" data-t="9.1" style="border-color:var(--red)"><div class="small">Last day · closed on public holidays</div><div class="h3"><span class="red">Thursday 31 December</span></div></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${photoBgE('site/news/n196.jpg')}
        <div class="dyk-shade"></div>
        <div class="step a" data-a="left"><b>2</b><span>Your polling unit</span></div>
        <div class="gap-s"></div>
        <div class="h2 a" data-a="up" data-t="2.1">You can only vote at <span class="mark">yours</span></div>
        <div class="gap"></div>
        <div class="card a" data-a="left" data-t="5" style="border-color:var(--gold)"><div class="small">Find it now</div><div class="h3">cvr.inecnigeria.org/pu</div></div>
        <div class="gap-s"></div>
        <div class="h3 a" data-a="up" data-t="6.3">Then go and see it <span class="hl">before the day</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${footage('lagos', 624, 5, .8, LAG)}
        <div class="step a" data-a="left"><b>3</b><span>Go early</span></div>
        <div class="gap-s"></div>
        <div class="h2 a" data-a="up" data-t="2.2">The <span class="mark">BVAS</span> checks</div>
        <div class="gap-s"></div>
        <div class="check a" data-a="left" data-t="4.6"><div class="n tick">✓</div><div class="t">Your PVC</div></div>
        <div class="check a" data-a="left" data-t="5.9"><div class="n tick">✓</div><div class="t">Your fingerprint or face</div></div>
        <div class="gap-s"></div>
        <div class="h3 a" data-a="up" data-t="7.7">Bring water. <span class="gold">Bring patience.</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${photoBgE('site/news/n345.jpg')}
        <div class="dyk-shade"></div>
        <div class="step a" data-a="left"><b>4</b><span>Stay for the count</span></div>
        <div class="gap-s"></div>
        <div class="h2 a" data-a="up" data-t="2.5">Counted <span class="mark">in the open</span></div>
        <div class="sub a" data-a="up" data-t="4">Right there, at your polling unit</div>
        <div class="gap"></div><div class="gap"></div>
        <div class="a" data-a="stamp" data-t="6.4"><span class="stamp green">Result posted there</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${photoBgE('site/news/n277.jpg', 'top')}
        <div class="dyk-shade hvc-dark"></div>
        <div class="step a" data-a="left"><b>5</b><span>Check it online</span></div>
        <div class="gap-s"></div>
        <div class="h2 a" data-a="up" data-t="2.4">Find your unit on <span class="mark">IReV</span></div>
        <div class="sub a" data-a="up" data-t="5">INEC’s results website</div>
        <div class="gap"></div>
        <div class="card a" data-a="left" data-t="7.2"><div class="small">Compare</div><div class="h3">The result online = <span class="hl">the one you saw posted</span>?</div></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${footage('abuja', 438, 2, .7, ABJ)}
        <div class="big a hl" data-a="count" data-t="0" data-to="100.7" data-dec="1" data-suf="M">100.7M</div>
        <div class="body a" data-a="up" data-t="1.9">Nigerians on the <b>final register</b></div>
        <div class="gap"></div>
        <div class="h2 a" data-a="up" data-t="4.5">Which of the 5 have <span class="mark">you done</span>?</div>
        <div class="gap-s"></div>
        <div class="h3 a" data-a="up" data-t="6.8">Save it. Send it to <span class="gold">5 people</span>.</div>` },
      sources([
        '<b>INEC</b> notice via <b>Punch</b>, 7 Dec, and <b>Daily Trust</b>, 4 Dec 2026: PVC collection in person, at local government offices, until 31 December',
        '<b>INEC</b> voter portal: cvr.inecnigeria.org/pu (polling unit finder)',
        '<b>INEC</b> via <b>Premium Times</b>, 27 Nov 2026: BVAS accreditation, result sheets and IReV upload',
        '<b>INEC</b> final register via <b>Daily Trust</b>, 16 Dec 2026: 100,679,324 voters',
        'Photos as published with reports in Channels, Punch, Vanguard and Daily Trust. Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
      ]),
    ],
  },
  /* ------------------------------------------------------------------ */
  {
    id: 'promise-vs-reality',
    title: '6 · Promise vs reality: 3 years in',
    caption: 'In 2022 the promises were big: 12% growth, 15,000MW of power, meters for all, an end to extreme poverty. Here are the receipts 3 years later, including what did improve. Judge for yourself. 🇳🇬 #Nigeria2027 #PromiseVsReality #FactCheck #NigeriaDecides2027',
    scenes: [
      { dur: 4, html: `
        <div class="kicker a" data-a="up">2022 promises → 2026 data</div>
        <div class="h1 a" data-a="up" data-t=".1">Promise<br>vs<br><span class="mark">reality</span></div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t=".8">President Tinubu's campaign promises, checked against the receipts.</div>` },
      { dur: 5, html: `<div class="kicker a" data-a="up">Promise 1 · The economy</div>${receipt('promise-growth', { kind: 'prom' })}` },
      { dur: 6, html: `<div class="kicker a" data-a="up">Promise 1 · The economy</div>${receipt('reality-growth', { stamp: 'Far behind', stampCls: 'amber', note: '4.43% vs 12% promised' })}` },
      { dur: 5, html: `<div class="kicker a" data-a="up">Promise 2 · Electricity</div>${receipt('promise-power', { kind: 'prom' })}` },
      { dur: 6, mood: 'red', html: `<div class="kicker a" data-a="up">Promise 2 · Electricity</div>${receipt('reality-power', { stamp: 'Not delivered', note: '5,802 MW of 15,000 promised' })}` },
      { dur: 4.5, html: `<div class="kicker a" data-a="up">Promise 3 · Electricity bills</div>${promiseCard('All electricity bills will be meter-based.', 'Renewed Hope Agenda, p.30')}` },
      { dur: 6, html: `<div class="kicker a" data-a="up">Promise 3 · Electricity bills</div>${receipt('reality-meters', { stamp: 'Not yet', stampCls: 'amber', note: '4.8M homes still unmetered' })}` },
      { dur: 4.5, html: `<div class="kicker a" data-a="up">Promise 4 · Poverty</div>${promiseCard('End extreme poverty.', 'Renewed Hope Agenda, 2022')}` },
      { dur: 6, mood: 'red', html: `<div class="kicker a" data-a="up">Promise 4 · Poverty</div>${receipt('reality-poverty', { stamp: 'Worse', note: '56% → 63% in poverty' })}` },
      { dur: 6, mood: 'red', html: `<div class="kicker a" data-a="up">Promise 5 · Refineries</div>${receipt('reality-refinery', { label: 'Reality', stamp: 'Failed so far', note: 'Shut down after a $1.5bn rehab' })}` },
      { dur: 7, html: `
        <div class="kicker a" data-a="up">To be fair: what improved</div>
        <div class="vs">
          <div class="card a" data-a="left" data-t=".2"><div class="small hl">Inflation</div><div class="h3">Down from 34.8% (Dec 2024) to 14.6%</div></div>
          <div class="card a" data-a="left" data-t=".5"><div class="small hl">Foreign reserves</div><div class="h3">$35.1bn → $54.9bn</div></div>
          <div class="card a" data-a="left" data-t=".8"><div class="small hl">Oil theft</div><div class="h3">Lowest since 2009</div></div>
          <div class="card a" data-a="left" data-t="1.1"><div class="small hl">Non-oil exports</div><div class="h3">Record $6.1bn in 2025</div></div>
        </div>
        <div class="src a" data-a="fade" data-t="1.6">Rated TRUE by FactCheckHub, 2 Oct 2026 · CBN reserve data</div>` },
      { dur: 5, html: `
        <div class="kicker a" data-a="up">The scorecard</div>
        <div class="row a" data-a="up" data-t=".1" style="gap:22px">
          <div class="card" style="flex:1;text-align:center"><div class="big red" style="font-size:160px">0</div><div class="small">Fully kept</div></div>
          <div class="card" style="flex:1;text-align:center"><div class="big gold" style="font-size:160px">2</div><div class="small">Behind / not yet</div></div>
          <div class="card" style="flex:1;text-align:center"><div class="big red" style="font-size:160px">3</div><div class="small">Not delivered / worse / failed</div></div>
        </div>
        <div class="gap"></div>
        <div class="h3 a" data-a="up" data-t=".9">Some numbers are up. The big promises are not met.</div>
        <div class="gap-s"></div>
        <div class="h2 a hl" data-a="pop" data-t="1.5">Judge the record.</div>` },
      sources([
        '<b>Promises:</b> BusinessDay, 9 Jun 2022 · Nairametrics, 10 Jun 2022 · Renewed Hope Agenda',
        '<b>Growth:</b> NBS via Nairametrics, 31 Aug 2026',
        '<b>Power:</b> TCN via Nairametrics, 6 Mar 2025 · <b>Meters:</b> Nairametrics, 2 Oct 2026',
        '<b>Poverty:</b> World Bank via Nairametrics, 10 Apr 2026',
        '<b>Refineries:</b> NNPC via Nairametrics, 5 Feb 2026 · <b>Fair check:</b> FactCheckHub, 2 Oct 2026',
      ]),
    ],
  },
  /* ------------------------------------------------------------------ */
  {
    id: 'fact-check',
    title: '7 · Fact-check: what the presidency said',
    caption: '"$30 billion in foreign investment." "Ways and Means debt cleared." Independent fact-checkers looked at the presidency\'s claims: here are the verdicts, the ones that were TRUE, and fakes about the President you should not share either. 🇳🇬 #Nigeria2027 #FactCheck #Dubawa #FactCheckHub',
    scenes: [
      { dur: 4, html: `
        <div class="kicker a" data-a="up">Independent fact-checkers</div>
        <div class="h1 a" data-a="up" data-t=".1">Fact-check:<br>what the<br><span class="mark">presidency</span><br>said</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t=".8">Claims from official speeches and accounts, and the verdicts.</div>` },
      { dur: 4.5, html: `<div class="kicker a" data-a="up">Claim 1 · Investment</div>${claimCard('Nigeria attracted foreign direct investments worth more than $30 billion in the last year.', 'President Tinubu · Independence Day broadcast, 1 Oct 2024')}` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">Claim 1 · Investment</div>${receipt('fc-fdi', { label: 'Verdict', stamp: 'False', note: 'NBS: about $363M in 9 months' })}` },
      { dur: 4.5, html: `<div class="kicker a" data-a="up">Claim 2 · Debt</div>${claimCard('We have cleared the Ways and Means debt of over ₦30 trillion.', 'President Tinubu · Independence Day broadcast, 1 Oct 2024')}` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">Claim 2 · Debt</div>${receipt('fc-waysmeans', { label: 'Verdict', stamp: 'Misleading', stampCls: 'amber', note: 'Turned into a 40-year loan, not paid off' })}` },
      { dur: 4.5, html: `<div class="kicker a" data-a="up">Claim 3 · A "new" message</div>${claimCard('A video of the President asking Nigerians to look beyond temporary pains, posted during the #EndBadGovernance protests.', '@NGRPresident and @officialABAT on X · 7 Aug 2024', 'Posted')}` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">Claim 3 · A "new" message</div>${receipt('fc-oldvideo', { label: 'Verdict', stamp: 'Misleading', stampCls: 'amber', note: 'Old July 2023 video, not new' })}` },
      { dur: 6.5, html: `<div class="kicker a" data-a="up">To be fair: claims rated TRUE</div>${receipt('factcheck-economy', { label: 'Verdict', stamp: 'True', stampCls: 'green', note: 'Growth, inflation, oil theft, exports (Oct 2026)' })}` },
      { dur: 6, html: `
        <div class="kicker a" data-a="up">Fakes about the President: don't share them</div>
        <div class="vs">
          <div class="card a" data-a="left" data-t=".2"><div class="small red">Misleading</div><div class="h3">"Named the world's 3rd most corrupt person"</div><div class="sub" style="margin-top:6px">He got the 3rd most nominations in an OCCRP reader poll. Not a ranking. (Dubawa)</div></div>
          <div class="card a" data-a="left" data-t=".6"><div class="small gold">Unproven</div><div class="h3">"He lives in France and rules remotely"</div><div class="sub" style="margin-top:6px">No evidence. Two trips to France in 2026. (FactCheckHub)</div></div>
        </div>
        <div class="gap"></div>
        <div class="h3 a" data-a="up" data-t="1.4">Fakes make the real facts easier to dismiss.</div>` },
      { dur: 4.5, html: `
        <div class="kicker a" data-a="up">The rule</div>
        <div class="h1 a" data-a="up" data-t=".1">Check<br>every claim.</div>
        <div class="h1 a hl" data-a="pop" data-t=".7">From every side.</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t="1.3">Then vote on January 16.</div>` },
      sources([
        '<b>Claims 1–2:</b> FactCheckHub, “Fact-checking Tinubu’s independence day speech”, Oct 2024',
        '<b>Claim 3:</b> Dubawa, 10 Aug 2024 (presidency X pages, old video)',
        '<b>TRUE claims:</b> FactCheckHub, 2 Oct 2026',
        '<b>Fakes:</b> Dubawa (OCCRP “3rd most corrupt”) · FactCheckHub (France claim)',
      ]),
    ],
  },
  /* ------------------------------------------------------------------ */
  {
    id: 'where-the-money-went',
    title: '8 · Where did the money go?',
    caption: 'The Auditor-General flagged ₦1.34 trillion in lapses. ₦33.75bn in cash transfers could not be verified. Big trials are still dragging. Here are the receipts, with the agencies\' replies. Allegations are not convictions, so demand the trials finish. 🇳🇬 #Nigeria2027 #Accountability #AuditorGeneral #EFCC',
    scenes: [
      { dur: 4.5, html: `
        <div class="kicker a" data-a="up">Audits · court cases · spending</div>
        <div class="h1 a" data-a="up" data-t=".1">Where did<br>the <span class="mark">money</span><br>go?</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t=".8">Only official reports, court records and verified facts. An allegation is not a conviction.</div>` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">1 · The Auditor-General's report</div>${receipt('m-audit', { label: 'Official audit', stamp: '₦1.34tn', note: 'Irregularities and lapses across ministries and agencies' })}` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">2 · Cash transfers to the poor</div>${receipt('m-cashtransfer', { label: 'Official audit', stamp: 'Unverified', stampCls: 'amber', note: '₦33.75bn. The office disputes part of the finding' })}` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">3 · Humanitarian ministry</div>${receipt('m-bettaedu', { label: 'Reported', stamp: 'Suspended', stampCls: 'amber', note: '₦585M memo to a private account. EFCC probe' })}` },
      { dur: 6.5, html: `<div class="kicker a" data-a="up">4 · Ex-CBN governor</div>${receipt('m-emefiele', { label: 'In court', stamp: 'On trial', stampCls: 'amber', note: 'Emefiele: 20 counts. Denies the charges' })}` },
      { dur: 6.5, html: `<div class="kicker a" data-a="up">5 · Ex-Kogi governor</div>${receipt('m-bello', { label: 'In court', stamp: 'On trial', stampCls: 'amber', note: 'Yahaya Bello: ₦80bn. Denies it, and is an APC Senate candidate' })}` },
      { dur: 6.5, mood: 'red', html: `<div class="kicker a" data-a="up">6 · Spending choices</div>${receipt('m-suvs', { label: 'Verified', stamp: 'True', stampCls: 'green', note: '₦70bn for SUVs for 469 lawmakers, during a cost-of-living crisis' })}` },
      { dur: 5.5, html: `
        <div class="kicker a" data-a="up">What we should demand</div>
        <div class="check a" data-a="left" data-t=".1"><div class="n">1</div><div class="t">Finish the trials<span>Courts, not TikTok, decide guilt. Years of delay help nobody.</span></div></div>
        <div class="check a" data-a="left" data-t=".5"><div class="n">2</div><div class="t">Answer the audit<span>Agencies must appear before the Public Accounts Committees.</span></div></div>
        <div class="check a" data-a="left" data-t=".9"><div class="n">3</div><div class="t">Sign the Audit Service Bill<span>Give the Auditor-General real independence.</span></div></div>` },
      { dur: 4, html: `
        <div class="h1 a" data-a="up">It's our<br>money.</div>
        <div class="h1 a hl" data-a="pop" data-t=".7">Ask where it went.</div>` },
      sources([
        '<b>Audit:</b> Auditor-General report to NASS, Jul 2026, via Daily Trust · StatePress',
        '<b>Edu:</b> ICIR, Jan 2024 · <b>Emefiele:</b> Naija News, 20 Oct 2026',
        '<b>Bello:</b> Nairametrics, 24 Apr 2026 · allAfrica, May 2026',
        '<b>SUVs:</b> Dubawa, 11 Aug 2024 (rated TRUE)',
        'Everyone named is presumed innocent unless convicted by a court.',
      ]),
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'candidate-scorecard',
    title: '9 · Candidate scorecard',
    caption: 'Tinubu, Atiku, Obi: same questions, same rules. Experience, 2027 pitch, what is on the record (with their own replies), and the question each one must answer. Score them yourself. 🇳🇬 #Nigeria2027 #Tinubu #Atiku #PeterObi #KnowYourCandidates',
    scenes: [
      { dur: 4, html: `
        <div class="kicker a" data-a="up">Same questions · same rules</div>
        <div class="h1 a" data-a="up" data-t=".1">Candidate<br><span class="mark">scorecard</span></div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t=".8">Tinubu. Atiku. Obi. Every claim has a source. Every allegation comes with their reply.</div>` },
      trio('Round 1 · Experience', [
        ['Bola Tinubu', 'APC', 'var(--apc)', 'Lagos governor 8 yrs · President since 2023'],
        ['Atiku Abubakar', 'ADC', 'var(--adc)', 'Vice President 8 yrs (1999–2007) · businessman'],
        ['Peter Obi', 'NDC', 'var(--ndc)', 'Anambra governor ~8 yrs (2006–2014) · businessman'],
      ]),
      trio('Round 2 · The 2027 pitch', [
        ['Bola Tinubu', 'APC', 'var(--apc)', 'Continue reforms: a $1 trillion economy by 2030'],
        ['Atiku Abubakar', 'ADC', 'var(--adc)', 'Restore a form of fuel subsidy · restructure the federation'],
        ['Peter Obi', 'NDC', 'var(--ndc)', 'Move Nigeria from consumption to production'],
      ]),
      { dur: 7, html: `<div class="kicker a" data-a="up">Round 3 · On the record · Tinubu</div>${receipt('s-tinubu', { label: 'On record', stamp: '$460,000', stampCls: 'amber', note: '1993 US case. Tribunal (2023): not a conviction' })}` },
      { dur: 7, html: `<div class="kicker a" data-a="up">Round 3 · On the record · Atiku</div>${receipt('s-atiku', { label: 'On record', stamp: '$40M', stampCls: 'amber', note: '2010 US Senate report. He denies wrongdoing' })}` },
      { dur: 7, html: `<div class="kicker a" data-a="up">Round 3 · On the record · Obi</div>${receipt('s-obi', { label: 'On record', stamp: 'Undeclared', stampCls: 'amber', note: 'Pandora Papers, 2021. Says he broke no law' })}` },
      trio('Round 4 · The question each must answer', [
        ['Bola Tinubu', 'APC', 'var(--apc)', 'Your 2022 targets were missed. Why trust the 2030 ones?'],
        ['Atiku Abubakar', 'ADC', 'var(--adc)', 'How will you pay for a fuel subsidy, and stop the leakages this time?'],
        ['Peter Obi', 'NDC', 'var(--ndc)', 'How, how fast, and with what money will production replace imports?'],
      ]),
      { dur: 4.5, html: `
        <div class="h1 a" data-a="up">No perfect<br>candidate.</div>
        <div class="h1 a hl" data-a="pop" data-t=".7">Score them yourself.</div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t="1.3">Then vote on January 16.</div>` },
      sources([
        '<b>Offices and tickets:</b> INEC 2026 · Wikipedia',
        '<b>Pitches:</b> Renewed Hope plan 2026–2030 · Atiku/ADC screening speech, Arise TV · Obi manifesto launch, VON',
        '<b>Tinubu:</b> Vanguard, 11 Apr 2023 · <b>Atiku:</b> US Senate PSI report 2010, via Vanguard',
        '<b>Obi:</b> ICIR/Premium Times Pandora Papers, Oct 2021 · ThisDay, 7 Oct 2021',
        'Allegations are not convictions. None of the three has been convicted.',
      ]),
    ],
  },
];
/* Narration: one line per scene, in order, as [emotion, words].
   Emotions: 'calm' 'serious' 'grave' 'urgent' 'hopeful' 'fired'
   (render.mjs turns these into delivery settings for the voice engine).
   Write numbers the way they should be SAID. Commas, full stops and "..." become pauses.
   A scene stretches automatically if its line runs longer than the scene. */
window.NARRATION = {
  'countdown': [
    ['urgent',  'Nigerians... mark this date. January sixteenth, twenty twenty-seven. That is when we choose our next president. Governorship elections follow, on February sixth.'],
    ['serious', 'One hundred and three million of us are registered to vote. Lagos, Kano and Kaduna lead the list.'],
    ['calm',    'Three names stand out. President Bola Tinubu, APC. Atiku Abubakar, ADC. And Peter Obi, NDC... with Rabiu Kwankwaso as his running mate.'],
    ['grave',   'But listen to this. In twenty twenty-three, only twenty-six point seven percent of registered voters actually voted. Nearly seven out of ten... stayed at home.'],
    ['fired',   'Not this time. Collect your PVC. Know your polling unit. Vote on January sixteenth, and stay until every vote is counted. Show up!'],
    ['hopeful', 'Every number here has a source. Share this video. Facts travel when you send them.'],
  ],
  'your-money': [
    ['urgent',  "Before May twenty twenty-three, a litre of petrol in Lagos cost one hundred and eighty-four naira. This December, it's about one thousand, one hundred. Here's what happened to your money, in four numbers."],
    ['serious', "Number one. Petrol. The fuel subsidy ended in May twenty twenty-three, and the price rose about six times. But since late November, prices have been falling, as Dangote's refinery and other sellers cut their rates. NNPC stations in Lagos were at one thousand, one hundred and forty-nine naira in mid-December."],
    ['serious', "Number two. The dollar. In May twenty twenty-three, the official rate was about four hundred and sixty naira to the dollar. On December fifteenth, it closed at one thousand, four hundred and five. So your naira buys about a third of the dollars it used to. This year, though, the rate has barely moved."],
    ['serious', "Number three. Prices. Inflation fell for the sixth month in a row in November, to thirteen point nine percent. But food inflation is higher, at almost eighteen percent. Slower rises don't mean lower prices."],
    ['grave',   "Number four. Poverty. The World Bank says sixty-three percent of Nigerians were poor in twenty twenty-five, about one hundred and forty million people. That's up from fifty-six percent in twenty twenty-three. The government says the bank's latest update shows the rise has now stopped."],
    ['calm',    "The government says ending the subsidy and floating the naira were needed to fix the economy. Critics say ordinary people paid the price. So who has the better plan for your money? Compare the candidates on Naija Decides."],
    ['fired',   "Prices don't vote. You do. Saturday, January sixteenth."],
    ['calm',    'The sources are on screen.'],
  ],
  'rewind-2023': [
    ['grave',   'In twenty twenty-three, sixty-eight and a half million registered Nigerians did not vote. Only twenty-five million, out of ninety-three million, turned up.'],
    ['calm',    "Here's the official result. Tinubu won with eight point eight million votes. Atiku had almost seven million, Peter Obi six point one million, and Kwankwaso one point five million. Tinubu and Atiku won twelve states each, Obi won eleven plus Abuja, and Kwankwaso won Kano."],
    ['urgent',  "Now do the maths. First and second place were one point eight million votes apart. That's less than three percent of the people who stayed home."],
    ['serious', "Twenty twenty-seven is a new race. Eighteen candidates are on the ballot, several of them with new parties, and over one hundred million Nigerians are registered. Old results don't carry over. Turnout decides."],
    ['fired',   "Don't let sixty-eight million people stay home again. Collect your voter card at your INEC local government office by December thirty-first. Then vote on January sixteenth."],
    ['calm',    'The sources are on screen.'],
  ],
  'know-the-candidates': [
    ['calm',    'Before you vote, know the candidates. Three leading tickets... and the same questions for all of them.'],
    ['serious', 'Bola Tinubu, APC. President since May twenty twenty-three, and governor of Lagos State from nineteen ninety-nine to two thousand and seven. His running mate is Vice President Kashim Shettima.'],
    ['serious', 'Atiku Abubakar, ADC. Vice President from nineteen ninety-nine to two thousand and seven, and the PDP candidate in twenty nineteen and twenty twenty-three. His running mate is Rotimi Amaechi.'],
    ['serious', 'Peter Obi, NDC. Governor of Anambra State from two thousand and six to twenty fourteen, and the Labour Party candidate in twenty twenty-three. His running mate is Rabiu Kwankwaso.'],
    ['grave',   'Why do we need change? Poverty, up to sixty-three percent. Petrol, seven times more expensive. The naira has lost two thirds of its value. So ask every candidate... what is your plan?'],
    ['fired',   'Compare them. Question them. Then choose for yourself. Vote on January sixteenth, and protect your vote!'],
    ['calm',    'The sources are on screen. Share this, and let the facts travel.'],
  ],
  'protect-your-vote': [
    ['urgent',  "You can queue for hours on January sixteenth... and still not vote. Five things make sure that's not you."],
    ['serious', 'One. Your voter card, your PVC. No card, no vote. Collect it yourself at your INEC local government office, by December thirty-first.'],
    ['serious', "Two. Your polling unit. You can only vote at the one you're registered at. So find it now, and go and see it before the day."],
    ['serious', 'Three. Go early. A machine called BVAS checks your card, then your fingerprint or face. Bring water, and bring patience.'],
    ['serious', 'Four. Stay for the count. It happens in the open, right there at your unit, and the result is posted for everyone to see.'],
    ['urgent',  "Five. Check it online. Find your unit on IReV, INEC's results website, and compare it with the result you saw posted."],
    ['hopeful', 'One hundred point seven million Nigerians are on the final register. Which of these five have you done already? Save this, and send it to five people.'],
    ['calm',    'The sources are on screen.'],
  ],
  'promise-vs-reality': [
    ['serious', 'In twenty twenty-two, candidate Tinubu made big promises. Three years into his presidency... here are the receipts.'],
    ['serious', 'Promise one: the economy. His agenda targeted twelve percent growth.'],
    ['serious', 'Reality? The best quarter so far was four point four three percent. Far behind.'],
    ['serious', 'Promise two: fifteen thousand megawatts of electricity.'],
    ['grave',   'Reality: the highest the national grid has ever reached is about five thousand eight hundred megawatts. Not delivered.'],
    ['serious', 'Promise three: every electricity bill based on a meter. No more estimated bills.'],
    ['serious', 'Reality: four point eight million customers still have no meter. Not yet.'],
    ['serious', 'Promise four: end extreme poverty.'],
    ['grave',   'Reality: the World Bank says poverty rose to sixty-three percent in twenty twenty-five. That is worse.'],
    ['grave',   'And the refineries? NNPC shut down the state-owned refineries, after the Port Harcourt rehab. Failed, so far.'],
    ['calm',    'To be fair, some things improved. Inflation is down from its peak. Foreign reserves are up. Oil theft is the lowest since two thousand and nine. And non-oil exports hit a record. Fact-checkers rated these claims true.'],
    ['fired',   'The scorecard. Five big promises. None fully kept. Some numbers are up, but the big promises are not met. Judge the record, and vote on January sixteenth!'],
    ['calm',    'Every article is on screen. Look them up, then share this.'],
  ],
  'fact-check': [
    ['serious', 'What has the presidency told Nigerians... and what did independent fact-checkers find?'],
    ['serious', 'Claim one. On Independence Day twenty twenty-four, the President said Nigeria attracted more than thirty billion dollars in foreign direct investment in a year.'],
    ['grave',   'The verdict: false. Official NBS data shows about three hundred and sixty-three million dollars over nine months. Not thirty billion.'],
    ['serious', 'Claim two. In the same speech: we have cleared the Ways and Means debt of over thirty trillion naira.'],
    ['grave',   'The verdict: misleading. The debt was not paid off. It was turned into a forty-year loan that Nigerians will keep paying.'],
    ['serious', 'Claim three. During the hunger protests in August twenty twenty-four, the presidency posted a video of the President asking Nigerians to look beyond temporary pains.'],
    ['grave',   'The verdict: misleading. It was an old video from July twenty twenty-three, posted without saying so.'],
    ['calm',    'To be fair, some claims checked out. In October twenty twenty-six, fact-checkers rated his claims on growth, inflation, oil theft and exports... true.'],
    ['urgent',  'And fakes about the President? Don\'t share them. He was never named the world\'s third most corrupt person. And there is no evidence he lives in France. Fakes make the real facts easier to dismiss.'],
    ['fired',   'So check every claim. From every side. Then vote on January sixteenth!'],
    ['calm',    'Every fact-check is on screen. Look them up, then share this.'],
  ],
  'where-the-money-went': [
    ['serious', 'Where did the money go? Only official reports, court records and verified facts here. And remember: an allegation is not a conviction.'],
    ['grave',   'One. The Auditor-General\'s latest report flagged irregularities and lapses worth over one point three four trillion naira, across ministries and agencies.'],
    ['grave',   'Two. Thirty-three point seven five billion naira in cash transfers to poor households. The auditors could not confirm it reached real beneficiaries. The office disputes part of this.'],
    ['serious', 'Three. In January twenty twenty-four, the humanitarian minister was suspended after a memo asked for five hundred and eighty-five million naira to be paid into a private account. The EFCC investigated.'],
    ['serious', 'Four. The former Central Bank governor, Godwin Emefiele, is on trial on twenty counts. He denies the charges.'],
    ['serious', 'Five. Former Kogi governor Yahaya Bello is on trial over eighty billion naira. He denies it... and he is now an APC Senate candidate.'],
    ['grave',   'Six. Seventy billion naira for SUVs for four hundred and sixty-nine lawmakers. Verified true. During a cost-of-living crisis.'],
    ['urgent',  'So what should we demand? Finish the trials. Make the agencies answer the audit. And sign the Audit Service Bill, so the Auditor-General is truly independent.'],
    ['fired',   'It is our money. Ask where it went!'],
    ['calm',    'Every source is on screen. Everyone named is presumed innocent unless convicted by a court.'],
  ],
  'candidate-scorecard': [
    ['calm',    'Tinubu. Atiku. Obi. Same questions, same rules. Every claim has a source, and every allegation comes with their reply.'],
    ['serious', 'Round one: experience. Tinubu governed Lagos for eight years and has been President since twenty twenty-three. Atiku was Vice President for eight years. Obi governed Anambra for about eight years.'],
    ['serious', 'Round two: the pitch. Tinubu wants to continue his reforms, toward a one trillion dollar economy by twenty thirty. Atiku promises to restore a form of fuel subsidy and restructure the federation. Obi wants to move Nigeria from consumption to production.'],
    ['serious', 'Round three: what is on the record. Tinubu forfeited four hundred and sixty thousand dollars in a US case in nineteen ninety-three. His side says it was a civil settlement, not a conviction, and a tribunal agreed in twenty twenty-three.'],
    ['serious', 'Atiku: a twenty ten US Senate report said over forty million dollars in suspect funds entered the US through his wife\'s accounts. He says no court has ever found him guilty.'],
    ['serious', 'Obi: the Pandora Papers said he did not declare offshore companies while governor. He says he broke no law.'],
    ['urgent',  'Round four: the question each must answer. Tinubu: your targets were missed... why trust the next ones? Atiku: how will you pay for a fuel subsidy? Obi: how, how fast, and with what money?'],
    ['fired',   'There is no perfect candidate. Score them yourself. Then vote on January sixteenth!'],
    ['calm',    'All sources are on screen. None of the three has been convicted of a crime.'],
  ],
};

/* ---------------- "Meet the 18": one candidate per video ----------------
   Same structure for every candidate: who, path, record, questions, pitch, judge.
   Facts from Premium Times' Oct 2026 candidate profiles unless stated. */
const spotHero = (photo, name, party, color, part, hook) => ({ dur: 5, html: `
  <div class="kicker a" data-a="up">Meet the 18 · part ${part}</div>
  <div class="gap-s"></div>
  <div class="a" data-a="pop" data-t=".15" style="width:560px;height:560px;border-radius:50%;background:#0d3a24 center 20%/cover no-repeat url('${photo}');box-shadow:0 0 0 14px ${color},0 0 0 28px rgba(2,15,8,.9),0 40px 90px rgba(0,0,0,.55)"></div>
  <div class="gap"></div>
  <div class="a" data-a="up" data-t=".5"><span class="pill" style="background:${color};color:#021;border-color:transparent">${party}</span></div>
  <div class="h1 a" data-a="up" data-t=".7" style="margin-top:18px">${name}</div>
  <div class="body a" data-a="up" data-t="1.1">${hook}</div>` });
const factCards = (kicker, rows, extra = '') => ({ dur: 5.6, html: `
  <div class="kicker a" data-a="up">${kicker}</div>
  ${rows.map(([k, v, note], i) => `<div class="card a" data-a="left" data-t="${.3 + i * .35}" style="margin-bottom:22px"><div class="small">${k}</div><div class="h3">${v}</div>${note ? `<div class="sub" style="margin-top:6px">${note}</div>` : ''}</div>`).join('')}${extra}` });
const judge = (q) => ({ dur: 4.6, html: `
  <div class="kicker a" data-a="up">Your call</div>
  <div class="h2 a" data-a="up" data-t=".2">${q}</div>
  <div class="gap"></div>
  <div class="h1 a hl" data-a="pop" data-t=".9">Judge for yourself.</div>
  <div class="gap"></div>
  <div class="body a" data-a="up" data-t="1.4">Then vote on <span class="mark">16 January 2027</span>.</div>` });

window.VIDEOS.push(
  {
    id: 'spotlight-seyi-makinde',
    title: 'Meet the 18: Seyi Makinde (APM)',
    caption: 'Meet the 18, part 1: Seyi Makinde, APM. Engineer, two-term Oyo governor, first run for president. His record, the questions, his pitch. Judge for yourself. Full fact file on Naija Decides: link in bio. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #SeyiMakinde #MeetThe18',
    scenes: [
      spotHero('site/photos/makinde.jpg', 'Seyi Makinde', 'APM', '#9fd3ff', 1, 'Governor of Oyo State. Now he wants to be president.'),
      factCards('Who is he?', [['Age', '58', 'Born 25 December 1967, Ibadan'], ['Studied', 'Electrical Engineering', 'University of Lagos'], ['Before politics', 'Engineer & businessman', 'Founded Makon Engineering']]),
      factCards('The road here', [['2015', 'Lost the Oyo governorship'], ['2019', 'Elected Oyo governor'], ['2023', 'Re-elected'], ['May 2026', 'APM presidential nominee']]),
      factCards('What he has done in Oyo', [['Schools', 'Scrapped the ₦3,000 school levy'], ['LAUTECH', 'Took sole ownership for Oyo State'], ['Roads', 'Large road-building programme']]),
      { dur: 5.4, mood: 'red', html: `
        <div class="kicker a red" data-a="up">The question</div>
        <div class="h2 a" data-a="up" data-t=".2">His running mate:<br><span class="mark">Lawal Daura</span></div>
        <div class="gap"></div>
        <div class="card a" data-a="left" data-t=".7"><div class="small">August 2018</div><div class="h3">Sacked as DSS chief</div><div class="sub" style="margin-top:6px">After masked agents blocked the National Assembly</div></div>
        <div class="gap"></div>
        <div class="body a" data-a="up" data-t="1.4">Ask why he chose him.</div>` },
      factCards('His 2027 pitch', [['Security', 'Decentralised policing'], ['Government', 'A 4-year transitional Government of National Unity']]),
      judge('Is this the plan Nigeria needs?'),
      sources(['<b>Premium Times</b> candidate profiles, Oct 2026', '<b>Wikipedia:</b> Seyi Makinde', '<b>INEC</b> final list of candidates, 2026']),
    ],
  },
  {
    id: 'spotlight-donald-duke',
    title: 'Meet the 18: Donald Duke (PRP)',
    caption: 'Meet the 18, part 2: Donald Duke, PRP. Former Cross River governor behind Obudu Ranch, Carnival Calabar and Tinapa. His record, the questions, his ₦300 petrol promise. Judge for yourself. Full fact file on Naija Decides: link in bio. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #DonaldDuke #MeetThe18',
    scenes: [
      spotHero('site/photos/duke.jpg', 'Donald Duke', 'PRP', '#ff5050', 2, 'The man behind Obudu, Carnival Calabar and Tinapa wants to be president.'),
      factCards('Who is he?', [['Age', '65', 'Born 30 September 1961, Calabar'], ['Studied', 'Law', 'Ahmadu Bello University; master\'s, University of Pennsylvania']]),
      factCards('The road here', [['Before 1999', 'Cross River finance commissioner'], ['1999 – 2007', 'Governor of Cross River'], ['2019', 'SDP presidential candidate', '34,746 votes'], ['June 2026', 'Cleared as PRP candidate']]),
      factCards('What he built', [['Obudu Ranch', 'Revived as a tourist resort'], ['Carnival Calabar', 'Launched the yearly festival'], ['Tinapa', 'Business & leisure resort']]),
      { dur: 5.4, mood: 'red', html: `
        <div class="kicker a red" data-a="up">The questions</div>
        <div class="card a" data-a="left" data-t=".3"><div class="small">Tinapa</div><div class="h3">Valued at ₦58.7bn</div><div class="sub" style="margin-top:6px">In Cross River's 2024 accounts. His successor disputes the debts it left.</div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t=".7"><div class="small">His nomination</div><div class="h3">Challenged in court</div><div class="sub" style="margin-top:6px">A PRP aspirant sued. The suit was dismissed.</div></div>` },
      { dur: 5.2, html: `
        <div class="kicker a" data-a="up">His 2027 pitch</div>
        <div class="h2 a" data-a="up" data-t=".2">Security and growth, and…</div>
        <div class="gap"></div>
        <div class="a" data-a="stamp" data-t=".8"><span class="stamp amber">Petrol at ₦300</span></div>
        <div class="gap"></div><div class="gap"></div>
        <div class="body a" data-a="up" data-t="1.4">Today it is about ₦1,335 a litre. <span class="hl">Ask him to show how.</span></div>` },
      judge('Can he deliver it?'),
      sources(['<b>Premium Times</b> candidate profiles, Oct 2026', '<b>Ripples Nigeria</b> / <b>Arise TV</b> (PRP nomination and court case)', '<b>Wikipedia:</b> Donald Duke']),
    ],
  },
);
Object.assign(window.NARRATION, {
  'spotlight-seyi-makinde': [
    ['urgent',  'Meet the eighteen, part one. Seyi Makinde, APM. Governor of Oyo State... and now he wants to be president.'],
    ['calm',    'He is fifty-eight, born in Ibadan. He studied electrical engineering at the University of Lagos, and built his own company, Makon Engineering, before politics.'],
    ['serious', 'He lost the Oyo governorship in twenty fifteen. Won it in twenty nineteen. Won again in twenty twenty-three. In May twenty twenty-six, the APM made him its presidential candidate.'],
    ['hopeful', 'In Oyo, he scrapped the three thousand naira school levy, took full ownership of LAUTECH for the state, and ran a big road-building programme.'],
    ['grave',   'Now the question. His running mate is Lawal Daura... who was sacked as head of the DSS in twenty eighteen, after masked agents blocked the National Assembly. Ask him why.'],
    ['serious', 'His pitch for twenty twenty-seven: decentralised policing, and a four-year transitional government of national unity.'],
    ['fired',   'Is this the plan Nigeria needs? Judge for yourself. Then vote on January sixteenth!'],
    ['calm',    'The sources are on screen.'],
  ],
  'spotlight-donald-duke': [
    ['urgent',  'Meet the eighteen, part two. Donald Duke, PRP. The man behind Obudu, Carnival Calabar and Tinapa... wants to be president.'],
    ['calm',    'He is sixty-five, born in Calabar. He studied law at Ahmadu Bello University, then got a master\'s degree in the United States.'],
    ['serious', 'He was Cross River\'s finance commissioner, then governor from nineteen ninety-nine to two thousand and seven. He ran for president in twenty nineteen, and got about thirty-five thousand votes. In twenty twenty-six, the PRP cleared him as its candidate.'],
    ['hopeful', 'As governor, he revived Obudu Ranch, launched Carnival Calabar, and built Tinapa, a business and leisure resort.'],
    ['grave',   'The questions. Tinapa is valued at fifty-eight point seven billion naira in the state\'s accounts, and his successor disputes the debts it left. A party member also challenged his nomination in court. That suit was dismissed.'],
    ['serious', 'His pitch: security, growth... and petrol at about three hundred naira a litre. Today it is around one thousand, three hundred. So ask him to show exactly how.'],
    ['fired',   'Can he deliver it? Judge for yourself. Then vote on January sixteenth!'],
    ['calm',    'The sources are on screen.'],
  ],
});

/* ---------------- "Did you know?" series: one jaw-drop fact, ~30s, creator's cloned voice ---------------- */
const photoBg = (img, pos = 'center') => `<div class="dyk-bg a" data-a="zoom" style="background-image:url('${img}');background-position:${pos}"></div>`;
window.VIDEOS.push({
  id: 'dyk-turnout',
  voice: 'clone',
  title: 'Did you know? 68 million stayed home',
  caption: 'Did you know? 68 million registered Nigerians did not vote in 2023. The winner got 8.8 million votes. 103 million of us are registered for 16 January 2027. Get your PVC. Sources: INEC. Full facts on Naija Decides: link in bio. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #PVC #DidYouKnow',
  scenes: [
    { dur: 4.2, html: `
      <div class="dyk-tag a" data-a="pop">Did you know?</div>
      <div class="gap"></div>
      <div class="dyk-num a" data-a="count" data-to="103428715" data-t=".3"></div>
      <div class="h2 a" data-a="up" data-t="1.1">Nigerians are registered to vote</div>
      <div class="sub a" data-a="up" data-t="1.5">INEC, October 2026</div>` },
    { dur: 5, mood: 'red', html: `
      ${photoBg('site/news/n38.jpg')}
      <div class="dyk-shade"></div>
      <div class="kicker a red" data-a="up">The 2023 election</div>
      <div class="dyk-big a" data-a="pop" data-t=".3"><span class="red">1</span> in <span class="red">4</span></div>
      <div class="h2 a" data-a="up" data-t=".8">actually voted</div>
      <div class="gap-s"></div>
      ${people(27, 1.1)}
      <div class="sub a" data-a="up" data-t="1.6">26.7% turnout · INEC</div>` },
    { dur: 7, html: `
      <div class="kicker a" data-a="up">Let that sink in</div>
      <div class="dyk-vs">
        <div class="dyk-row a" data-a="left" data-t=".3"><div class="dyk-n red" ><span class="a" data-a="count" data-to="68.5" data-dec="1" data-t=".4" data-suf="M"></span></div><div class="body">registered voters <b>stayed home</b></div></div>
        <div class="dyk-bar"><i class="a red-bg" data-a="bar" data-w="100" data-t=".6"></i></div>
        <div class="dyk-row a" data-a="left" data-t="1.4"><div class="dyk-n"><span class="a" data-a="count" data-to="8.79" data-dec="2" data-t="1.5" data-suf="M"></span></div><div class="body">votes <b>won the presidency</b></div></div>
        <div class="dyk-bar"><i class="a" data-a="bar" data-w="12.8" data-t="1.7"></i></div>
      </div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="2.6"><span class="stamp amber">Nearly 8×</span></div>
      <div class="sub a" data-a="up" data-t="3" style="margin-top:70px">INEC 2023: 93.5M registered, 26.7% turnout, winner 8,794,726 votes</div>` },
    { dur: 4.6, html: `
      ${photoBg('site/news/n39.jpg', 'center 30%')}
      <div class="dyk-shade"></div>
      <div class="kicker a" data-a="up">16 January 2027</div>
      <div class="h1 a" data-a="up" data-t=".2">Your vote<br><span class="mark">is the majority.</span></div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t=".9">Get your PVC. Find your polling unit. Show up.</div>` },
  ],
});
window.NARRATION['dyk-turnout'] = [
  ['urgent',  'Did you know? One hundred and three million Nigerians are now registered to vote.'],
  ['grave',   'But in the last election, only about one in four people actually voted.'],
  ['fired',   'Sixty-eight million registered voters stayed home. The winner got less than nine million votes. The people who stayed home could have decided it... nearly eight times over.'],
  ['hopeful', 'January sixteenth is coming. Get your PVC, find your polling unit, and show up.'],
];

/* Same "Did you know?" video in the two voices the creator picked, plus a two-voice version. */
(function(){
  const base = window.VIDEOS.find(v => v.id === 'dyk-turnout'), lines = window.NARRATION['dyk-turnout'];
  [['dyk-turnout-andrew', 'andrew', null], ['dyk-turnout-abeo', 'abeo', null], ['dyk-turnout-duo', 'abeo', ['andrew', 'abeo', 'andrew', 'abeo']], ['dyk-turnout-el', 'eleven', null]].forEach(([id, voice, who]) => {
    window.VIDEOS.push({ ...base, id, voice, scenes: base.scenes.slice() });
    window.NARRATION[id] = lines.map(([m, t], i) => who ? [m, t, who[i]] : [m, t]);
  });
})();

/* ---------------- Trending explainer: state police (8 Dec 2026), real footage + receipts, ElevenLabs voice ---------------- */
// Footage is a JPEG sequence made with ffmpeg from free Pexels clips (assets/footage/<name>/, kept out of git):
//   ffmpeg -i src.mp4 -vf "fps=30,crop=ih*9/16:ih,scale=720:1280" -q:v 4 assets/footage/<name>/%04d.jpg
// Same card for every candidate, alphabetical by surname/known name.
const spCand = (img, name, party, color, text, src, t) => `
  <div class="cand a" data-a="left" data-t="${t}" style="--c:${color};padding:20px 26px;gap:26px">
    <div class="ph" style="width:128px;height:128px;background-image:url('${img}')"></div>
    <div><div class="meta" style="margin:0 0 6px"><span class="party">${party}</span>${name}</div><div class="h3" style="font-size:50px">${text}</div><div class="small" style="font-size:24px;margin-top:6px">${src}</div></div>
  </div>`;
window.VIDEOS.push({
  id: 'trend-state-police',
  voice: 'eleven',
  title: 'State police is now law: what changes',
  caption: 'State police is now law. Tinubu signed the constitutional amendment at 3:17pm on 8 Dec 2026. What changes, what doesn\'t yet, what Lagos says, and where the candidates stand. Ask every candidate: who controls it, and who pays for it? Then vote on 16 January. Sources: The Sun, Vanguard, Premium Times, Punch. Footage: Abuja Drone Boys, Aduragbemi Akinboye (Pexels). Full facts on Naija Decides: link in bio. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #StatePolice #Nigeria',
  scenes: [
    { dur: 5, html: `
      ${footage('abuja', 438, 0, 1, ABJ)}
      <div class="brk a" data-a="pop"><i></i>Breaking · 8 Dec 2026</div>
      <div class="gap"></div>
      <div class="h1 a" data-a="up" data-t=".3">State police<br><span class="mark">is now law</span></div>
      <div class="gap-s"></div>
      <div class="body a" data-a="up" data-t="1.4">States can now set up their own police.</div>` },
    { dur: 5, html: `
      <div class="kicker a" data-a="up">Presidential Villa, Abuja · 3:17 pm</div>
      <div class="a" data-a="up" data-t=".2"><span class="srcpill real">Signed <span>The Sun · 8 Dec 2026</span></span></div>
      <div class="rcpt"><div class="paper head a" data-a="up" data-t=".4" style="max-height:1060px;margin-top:16px"><img src="assets/clips/sp-signed-head.png" alt="">${marksHtml(window.CLIPS['sp-signed'], 1.2)}</div></div>` },
    { dur: 6, html: `
      <div class="kicker a" data-a="up">What changed</div>
      <div class="card a" data-a="left" data-t=".3"><div class="small">Since 1999</div><div class="h3">Police on the <span class="red">Exclusive List</span></div><div class="sub" style="margin-top:6px">Federal government only</div></div>
      <div class="ba-arrow a" data-a="pop" data-t="4.9">↓</div>
      <div class="card a" data-a="left" data-t="5.3" style="border-color:var(--green-hi)"><div class="small">Now</div><div class="h3">Policing on the <span class="hl">Concurrent List</span></div><div class="sub" style="margin-top:6px">Federal <b>and</b> state</div></div>
      <div class="gap"></div>
      <div class="row a" data-a="up" data-t="8.4" style="align-items:center;gap:30px"><div class="big"><span class="a hl" data-a="count" data-to="36" data-t="8.5">0</span>/36</div><div class="body">state assemblies<br>approved it</div></div>` },
    { dur: 6, html: `
      ${footage('abuja', 438, 6.6, .55, ABJ)}
      <div class="kicker a" data-a="up">Not on your street tomorrow</div>
      <div class="step a" data-a="left" data-t="3.3"><b>1</b><span>Each state passes its own law</span></div>
      <div class="step a" data-a="left" data-t="5.9"><b>2</b><span>National minimum standards</span></div>
      <div class="step a" data-a="left" data-t="7.3"><b>3</b><span>An independent state police commission</span></div>
      <div class="step gold a" data-a="left" data-t="9.4"><b>14</b><span>Days for the Attorney-General to draft a national policing bill</span></div>` },
    { dur: 5, html: `
      <div class="kicker a" data-a="up">Until then</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:90px">The federal police stays <span class="mark">in charge</span> in every state</div>
      <div class="gap"></div>
      <div class="a" data-a="up" data-t="3.9"><span class="srcpill">Tinubu <span>The Sun · 8 Dec 2026</span></span></div>
      <div class="rcpt"><div class="paper quote a" data-a="right" data-t="4.2" style="width:100%;margin:18px 0 0"><img src="assets/clips/sp-novacuum-quote.png" alt="">${marksHtml(window.CLIPS['sp-novacuum'], 5.6)}</div></div>` },
    { dur: 6, html: `
      ${footage('lagos', 624, 0, 1, LAG)}
      <div class="kicker a" data-a="up">Lagos says it's almost ready</div>
      <div class="h3 a" data-a="up" data-t="3.2">About</div>
      <div class="dyk-num a" data-a="count" data-to="9000" data-t="3.5" style="font-size:200px;margin-bottom:6px">0</div>
      <div class="h3 a" data-a="up" data-t="4.4">Neighbourhood Watch personnel</div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="6.6"><div class="small">Being built</div><div class="h3" style="font-size:60px">A camp that will double as a <span class="hl">training centre</span></div></div>
      <div class="src" style="margin-top:22px">Governor Sanwo-Olu · Vanguard, 8 Dec 2026</div>` },
    { dur: 6, mood: 'red', html: `
      <div class="kicker a red" data-a="up">The big worry</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:92px">Could a governor use <span class="mark-red">state police</span> against opponents?</div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="5.1"><div class="small">The law promises</div><div class="h3" style="font-size:60px">Safeguards, national standards and oversight</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="7.3" style="border-color:var(--gold)"><div class="small">Lagos governor Sanwo-Olu</div><div class="h3" style="font-size:56px">“Must remain professional and <span class="gold">independent of partisan interests</span>”</div><div class="small" style="font-size:24px;margin-top:8px">Vanguard · 8 Dec 2026</div></div>` },
    { dur: 7, html: `
      <div class="kicker a" data-a="up">On the ballot · A to Z</div>
      <div class="cands" style="gap:18px">
        ${spCand('site/photos/atiku.jpg', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'State police + 100,000+ extra security personnel', 'Spokesman Kenneth Okonkwo · Premium Times, 8 Dec', 1.5)}
        ${spCand('site/photos/makinde.jpg', 'Seyi Makinde', 'APM', '#9fd3ff', 'Decentralised policing; backs state police, cites Amotekun', 'Weekly newsletter · Punch, 1 Dec', 8.1)}
        ${spCand('site/photos/obi.jpg', 'Peter Obi', 'NDC', 'var(--ndc)', 'State police with safeguards against political abuse', 'NDC manifesto · Punch, 8 Dec', 11.4)}
        ${spCand('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', 'Signed the amendment into law', 'The Sun, 8 Dec', 16.1)}
      </div>
      <div class="small a" data-a="up" data-t="16.8" style="font-size:26px;margin-top:20px">Shown: candidates with a reported position on state police. All 18 are on Naija Decides.</div>` },
    { dur: 6, html: `
      ${footage('lagos', 624, 10.4, 1, LAG)}
      <div class="kicker a" data-a="up">Before you vote, ask</div>
      <div class="dz-ask a" data-a="left" data-t="3" style="font-size:70px"><b>1</b>Who controls it?</div>
      <div class="dz-ask a" data-a="left" data-t="4.7" style="font-size:70px"><b>2</b>Who pays for it?</div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="6.6"><span class="stamp green">Vote · 16 January</span></div>` },
    sources([
      '<b>The Sun</b>, 8 Dec 2026: Tinubu signs state police bill into law',
      '<b>Vanguard</b>, 8 Dec 2026: the signing; Lagos readiness (Sanwo-Olu)',
      '<b>Premium Times</b>, 8 Dec 2026: Kenneth Okonkwo on Atiku\'s plan',
      '<b>Punch</b>, 8 Dec 2026: NDC manifesto · 1 Dec: Makinde newsletter',
      'Footage: Abuja Drone Boys; Aduragbemi Akinboye (Pexels)',
    ]),
  ],
});
window.NARRATION['trend-state-police'] = [
  ['urgent',  "It's official. Nigeria now has a law that lets states set up their own police."],
  ['serious', 'President Tinubu signed the constitutional amendment at the Villa in Abuja on Tuesday afternoon, at three-seventeen.'],
  ['serious', 'Since nineteen ninety-nine, only the federal government could run a police force. Now, policing moves to the concurrent list... and all thirty-six state assemblies approved it.'],
  ['serious', "But don't expect state police on your street tomorrow. Each state must first pass its own law, with national standards and an independent police commission. And the Attorney-General has fourteen days to draft a national policing bill."],
  ['calm',    'Until then, the federal police remains in charge in every state. Tinubu says there will be no vacuum, and no gaps.'],
  ['hopeful', "Lagos says it's almost ready. It already has about nine thousand neighbourhood watch personnel, and it's building a camp that will double as a training centre."],
  ['grave',   'The big worry: could a governor turn his own police against opponents? The law promises safeguards. Even Lagos governor Sanwo-Olu says officers must stay independent of party politics.'],
  ['serious', "And on the ballot? Atiku's campaign promises state police, plus more than a hundred thousand extra security personnel. Makinde's pitch is decentralised policing. Obi's manifesto promises state police, with safeguards against abuse. And Tinubu signed it."],
  ['urgent',  'So ask every candidate two questions. Who controls it? And who pays for it? Then vote on January sixteenth.'],
  ['calm',    'The sources are on screen.'],
];

/* Voter card (PVC) explainer, 10 Dec 2026. Facts: INEC statement of 4 Dec (Punch, Daily Trust), INEC notice of 6 Dec
   (Punch, 7 Dec) and INEC's "Get your downloadable PVC" page. No candidates: the same information for every voter. */
window.VIDEOS.push({
  id: 'pvc-deadline',
  voice: 'eleven',
  title: 'No PVC, no vote: collect yours by 31 December',
  caption: 'No PVC, no vote.',
  scenes: [
    { dur: 5, html: `
      ${footage('lagos', 624, 0, 1, LAG)}
      <div class="brk a" data-a="pop"><i></i>Vote · 16 January 2027</div>
      <div class="gap"></div>
      <div class="h1 a" data-a="up" data-t=".3">No PVC,<br><span class="mark">no vote</span></div>
      <div class="gap-s"></div>
      <div class="body a" data-a="up" data-t="2.9">You have until <b>31 December</b> to collect yours.</div>` },
    { dur: 6, html: `
      <div class="kicker a" data-a="up">This week · until Sunday 13 Dec</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Collect it at your <span class="mark">ward</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="6.5"><div class="small">Where</div><div class="h3">Your registration area</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="8.5" style="border-color:var(--gold)"><div class="small">When</div><div class="h3">9am to 3pm, every day</div></div>
      <div class="gap"></div>
      <div class="a" data-a="up" data-t="9.6"><span class="srcpill">INEC <span>Punch · Daily Trust, 4 Dec 2026</span></span></div>` },
    { dur: 6, html: `
      <div class="kicker a" data-a="up">14 to 31 December</div>
      <div class="step a" data-a="left" data-t="3.5"><b>1</b><span>Your INEC local government office</span></div>
      <div class="step a" data-a="left" data-t="6.2"><b>2</b><span>In the FCT: your area council office</span></div>
      <div class="step gold a" data-a="left" data-t="8.7"><b>!</b><span>Not on public holidays</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="pop" data-t="10.8" style="border-color:var(--red)"><div class="small">Collection stops</div><div class="h3"><span class="red">Thursday 31 December</span></div></div>
      <div class="src" style="margin-top:22px">INEC notice, 6 Dec 2026 · Punch, 7 Dec 2026</div>` },
    { dur: 5, html: `
      <div class="kicker a" data-a="up">Go yourself</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">No one can collect your card <span class="mark">for you</span></div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="3.4">INEC: cards are collected <b>in person only</b>.</div>
      <div class="src" style="margin-top:22px">INEC statement, 4 Dec 2026 · Punch, Daily Trust</div>` },
    { dur: 7, html: `
      <div class="kicker a" data-a="up">Moved, updated or replaced?</div>
      <div class="h3 a" data-a="up" data-t=".3" style="font-size:62px">Applied online for a transfer, an update or a new card? You may be able to <span class="hl">download</span> it.</div>
      <div class="gap"></div>
      <div class="step a" data-a="left" data-t="6.9"><b>1</b><span>cvr.inecnigeria.org</span></div>
      <div class="step a" data-a="left" data-t="9.3"><b>2</b><span>Get Downloadable PVC</span></div>
      <div class="step a" data-a="left" data-t="11.6"><b>3</b><span>Log in with the email you applied with</span></div>
      <div class="step gold a" data-a="left" data-t="14.2"><b>4</b><span>Print it. Take it to your polling unit.</span></div>
      <div class="src" style="margin-top:18px">INEC: Get your downloadable PVC</div>` },
    { dur: 6, html: `
      ${footage('abuja', 438, 0, .6, ABJ)}
      <div class="kicker a" data-a="up">Not sure where to go?</div>
      <div class="card a" data-a="left" data-t="2"><div class="small">Find your polling unit</div><div class="h3">cvr.inecnigeria.org/pu</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="5.4" style="border-color:var(--gold)"><div class="small">Call INEC</div><div class="h3">0700-CALL-INEC</div><div class="sub" style="margin-top:6px">0700-2255-4632 · short code 4632</div></div>
      <div class="src" style="margin-top:22px">INEC · Punch, 7 Dec 2026</div>` },
    { dur: 5, html: `
      ${footage('lagos', 624, 10.4, 1, LAG)}
      <div class="kicker a" data-a="up">Don't wait for election day</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:100px">Collect it.<br>Then <span class="mark">vote</span>.</div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="4.1"><span class="stamp green">Vote · 16 January</span></div>
      <div style="height:90px"></div>
      <div class="body a" data-a="up" data-t="6.4">Send this to someone who hasn't collected theirs.</div>` },
    sources([
      '<b>INEC</b> statement, 4 Dec 2026, via <b>Punch</b> and <b>Daily Trust</b>: ward collection, 14 to 31 Dec, in person only',
      '<b>INEC</b> notice, 6 Dec 2026, via <b>Punch</b>, 7 Dec: collection stops 31 Dec; 0700-CALL-INEC, 4632',
      '<b>INEC</b>: "Get your downloadable PVC" (inecnigeria.org)',
      'Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['pvc-deadline'] = [
  ['urgent',  'No voter card, no vote. And you have until December thirty-first to collect yours.'],
  ['serious', 'This week, INEC has moved collection to the wards. Until Sunday the thirteenth, go to your registration area, any day between nine a.m. and three p.m.'],
  ['serious', 'From the fourteenth to the thirty-first, collect it at your INEC local government office, or your area council office in the FCT. Not on public holidays. And collection stops on Thursday, December thirty-first.'],
  ['serious', 'Go yourself. INEC says cards are collected in person only. No one can collect yours for you.'],
  ['calm',    'Did you apply online to move, update or replace your card? You may be able to download it. Go to the INEC voter portal, choose Get Downloadable PVC, and log in with the email you applied with. Then print it, and take it to your polling unit.'],
  ['calm',    'Not sure where you registered? Check your polling unit on the INEC portal. Or call INEC on oh-seven-hundred, CALL INEC, or the short code forty-six thirty-two.'],
  ['urgent',  "Collect it now. Don't wait for election day. Then vote on January sixteenth. And send this to someone who still hasn't collected theirs."],
  ['calm',    'The sources are on screen.'],
];

/* ---------------- News brief (every other day, 00:00 WAT): the top election stories, Gen Z format ----------------
   Real news photos (credited to the outlet that published them) with motion, numbered stories, spoken-word captions.
   Stories are picked by importance, not by candidate; an accusation always carries the other side's reply. */
const nbBg = img => `<div class="nb-bg"><img src="${img}" alt=""></div><div class="nb-shade"></div>`;
const nbTop = (num, tag, sub, cls = '') => `<div class="nb-top a" data-a="left"><div class="nb-num ${cls}">${num}</div><div class="nb-tag">${tag}<small>${sub}</small></div></div>`;
const nbPhoto = (img, credit, kx = 1) => `<div class="nb-photo a" data-a="pop" data-t=".12"><img class="kb" data-kx="${kx}" src="${img}" alt=""><span class="pcred">${credit}</span></div>`;
const nbDuo = (a, b, credit) => `<div class="nb-photo a" data-a="pop" data-t=".12" style="display:flex"><img class="kb" data-kx="-1" src="${a}" alt="" style="width:50%"><img class="kb" data-kx="1" src="${b}" alt="" style="width:50%;border-left:4px solid #03130b"><span class="pcred">${credit}</span></div>`;
const nbHead = (html, t = .45) => `<div class="nb-head a" data-a="up" data-t="${t}">${html}</div>`;
const nbPill = (src, claim) => `<div class="nb-pill a ${claim ? 'claim' : ''}" data-a="up" data-t=".8">${claim ? 'Claim · ' : ''}${src}</div>`;
const nbRow = (img, name, party, color, text, where, t) => `
  <div class="cand a" data-a="left" data-t="${t}" style="--c:${color};padding:16px 22px;gap:22px">
    <div class="ph" style="width:112px;height:112px;background-image:url('${img}')"></div>
    <div><div class="meta" style="margin:0 0 4px"><span class="party">${party}</span>${name} · ${where}</div><div class="h3" style="font-size:44px">${text}</div></div>
  </div>`;
const NEWS_BRIEF_1 = {
  id: 'news-2026-12-13',
  voice: 'eleven',
  title: 'This week in Naija 2027 · Brief #1',
  caption: 'Rallies stoned, truck wars in Miami, a party split, Makinde vs Iru Ekun, and today is your last day to collect your PVC at your ward. The week in Nigeria\'s election race in under three minutes. 🇳🇬 Which story matters most to you? Sources: Daily Post, The Sun, Punch, Daily Trust, Tribune, Channels, Premium Times. Footage: Aduragbemi Akinboye, Abuja Drone Boys (Pexels). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria',
  scenes: [
    { dur: 4, cls: 'nb', cap: true, html: `${nbBg('site/news/n516.jpg')}
      <div class="brk a" data-a="pop"><i></i>News · Brief #1 · Sun 13 Dec</div>
      <div class="gap-s"></div>
      <div class="nb-photo flip-card a" data-a="pop" data-t=".05"><div class="flip" data-step=".65">${['n516', 'n534', 'n512', 'n498', 'n502'].map(n => `<img src="site/news/${n}.jpg" alt="">`).join('')}</div></div>
      <div class="h1 a" data-a="up" data-t=".2" style="font-size:112px;margin-top:30px">This week in <span class="mark">Naija 2027</span></div>` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n516.jpg')}
      ${nbTop('1', 'Security', 'Borno · Kebbi', 'red')}
      ${nbPhoto('site/news/n516.jpg', 'Photo: Daily Post')}
      ${nbHead('Rallies are <span class="y">turning violent</span>')}
      ${nbPill('Daily Post <span>11 Dec</span>')}` },
    { dur: 5, cls: 'nb', cap: true, html: `${nbBg('site/news/n534.jpg')}
      ${nbTop('1', 'Police', 'Nationwide', 'red')}
      ${nbPhoto('site/news/n534.jpg', 'IGP Olatunji Disu · Photo: Daily Post', -1)}
      ${nbHead('Illegal guns? <span class="y">Hand them in</span>')}
      ${nbPill('Daily Post · The Sun <span>11 & 12 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/photos/tinubu.jpg')}
      ${nbTop('2', 'Campaign', 'APC · ADC · NDC')}
      ${nbDuo('site/photos/tinubu.jpg', 'site/news/n529.jpg', 'Bola Tinubu (APC) · New trucks naming Atiku (ADC) and Obi (NDC), photo: Daily Post')}
      ${nbHead('Truck wars <span class="y">in Miami</span>')}
      ${nbPill('Punch · Daily Post <span>11 & 12 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n512.jpg')}
      ${nbTop('3', 'Party', 'Action Alliance')}
      ${nbDuo('site/news/n512.jpg', 'site/photos/omo-aje.jpg', 'AA logo · Rufai Omo-Aje (AA)')}
      ${nbHead('A party split <span class="y">over Tinubu</span>')}
      ${nbPill('Daily Post <span>11 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n498.jpg')}
      ${nbTop('4', 'Security', 'Oyo')}
      ${nbDuo('site/photos/makinde.jpg', 'site/news/n498.jpg', 'Seyi Makinde (APM) · Sunday Igboho, photo: Punch')}
      ${nbHead('Makinde vs <span class="y">Iru Ekun</span>')}
      ${nbPill('Punch · The Sun <span>10 & 11 Dec</span>', true)}` },
    { dur: 8, cls: 'nb', cap: true, html: `${nbBg('assets/footage/lagos/0300.jpg')}
      ${nbTop('5', 'On the trail', 'A to Z')}
      <div class="cands" style="gap:14px">
        ${nbRow('site/photos/atiku.jpg', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'Says roads to his rally were blocked', 'Rivers', 3.2)}
        ${nbRow('site/photos/makinde.jpg', 'Seyi Makinde', 'APM', '#9fd3ff', '“Between myself and the incumbent”', 'Ogun', 12.5)}
        ${nbRow('site/photos/obi.jpg', 'Peter Obi', 'NDC', 'var(--ndc)', 'Road walk through Port Harcourt', 'Rivers', 17.4)}
        ${nbRow('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', 'At the G20 as Shettima rallies Kwara', 'Miami · Kwara', 19.8)}
      </div>
      ${nbPill('Daily Trust · Tribune · Channels · Daily Post', true).replace('<div class="nb-pill', '<div style="font-size:21px;letter-spacing:.02em" class="nb-pill')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('assets/footage/lagos/0120.jpg')}
      ${nbTop('!', 'Your move', 'INEC', 'gold')}
      <div class="nb-photo a" data-a="pop" data-t=".12">${footage('lagos', 624, 4, 1)}<span class="pcred">Lagos · Aduragbemi Akinboye / Pexels</span></div>
      ${nbHead('Today: <span class="y">last day at your ward</span>')}
      ${nbPill('INEC via Punch <span>11 & 12 Dec</span>')}` },
    { dur: 5, cap: true, html: `
      ${footage('abuja', 438, 3, .7, ABJ)}
      <div class="kicker a" data-a="up">Your turn</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Which story matters <span class="mark">most</span> to you?</div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="1.6">Tell us in the comments 👇 Next brief: <b>Tuesday 15 Dec</b></div>` },
    sources([
      '<b>Daily Post</b>, 11 & 12 Dec 2026: Damasak APC rally (Amnesty); Kebbi suspects; Action Alliance; IGP on illegal guns; new Miami trucks; Kwara rally',
      '<b>The Sun</b>, 10 & 11 Dec 2026: IGP on Electoral Act penalties; Iru Ekun reply',
      '<b>Punch</b>, 10 to 12 Dec 2026: Miami trucks (APC, ADC); fake post on US threat; Igboho; INEC; PVC download',
      '<b>Daily Trust</b>, 12 Dec 2026: ADC on Port Harcourt rally roads · <b>Tribune</b>, <b>Channels</b>, 11 Dec 2026: Makinde; Obi',
      'Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
    ]),
  ],
};
window.VIDEOS.push(NEWS_BRIEF_1);
window.NARRATION['news-2026-12-13'] = [
  ['urgent',  "Rallies stoned. Trucks in Miami. A party at war with itself. Here's what went down in Nigeria's election race this week."],
  ['serious', 'Number one. Campaign violence is rising. In Damasak, Borno, youths stoned an APC rally, and Amnesty wants a full probe. In Kebbi, police paraded fourteen suspects after violence at an ADC rally.'],
  ['serious', 'And the Inspector-General of Police has ordered a nationwide crackdown on illegal guns, and told politicians and their supporters to hand them in. Under the new Electoral Act, vote buying can get you up to two years in jail.'],
  ['serious', "Number two. Truck wars in Miami. While Tinubu was at the G20, LED trucks drove around the city with allegations against him. The APC blamed Atiku, and the ADC says he didn't sponsor them. Now, new trucks with APC branding list allegations against Atiku and Obi. None of these claims has been proven in court. And that viral post saying Nigeria threatened America? It's fake."],
  ['serious', 'Number three. Drama in the Action Alliance. A faction led by Kenneth Udeze endorsed Tinubu. But Rufai Omo-Aje, the party\'s candidate on the ballot, says that meeting was illegal, and the party never endorsed Tinubu.'],
  ['serious', "Number four. In Oyo, Governor Makinde, who's also running for president, wants Sunday Igboho's group, Iru Ekun, stopped. Amnesty says Igboho must answer for threats. His group says it's a licensed security company, not a militia."],
  ['calm',    "Number five. On the campaign trail. In Port Harcourt, Atiku's campaign says roads to its rally were blocked, and blames the pro-Tinubu Rainbow Coalition. There's no word yet from the police. In Ogun, Makinde said Nigerians will decide between him and the incumbent. Obi walked the streets of Port Harcourt. And in Kwara, Shettima told voters they have no reason not to vote APC, while Tinubu is at the G20 in Miami."],
  ['urgent',  'And your move. Today, Sunday, is the last day to collect your voter card at your ward. After that, go to your INEC local government office, until December thirty-first. Applied online to move or replace your card? You may be able to download it from the INEC portal.'],
  ['hopeful', "That's your brief. Which story matters most to you? Tell us in the comments, and follow, so you don't miss the next one."],
  ['calm',    'The sources are on screen.'],
];

/* ---------------- News brief #2 (Tue 15 Dec, 00:00 WAT). Stories since Brief #1, picked by importance. ---------------- */
window.VIDEOS.push({
  id: 'news-2026-12-15',
  voice: 'eleven',
  title: 'This week in Naija 2027 · Brief #2',
  caption: 'A gunfire claim at Atiku\'s rally, soldiers told to stay out of politics, Miami trucks round two, an Anambra defection row, and the final voters\' register is out: 100.7 million voters. Nigeria\'s election race in about three minutes. 🇳🇬 Which story matters most to you? Sources: Premium Times, Punch, Channels, The Sun, Daily Trust, Daily Post, Tribune, BusinessDay. Footage: Aduragbemi Akinboye, Abuja Drone Boys (Pexels). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria',
  scenes: [
    { dur: 4, cls: 'nb', cap: true, html: `${nbBg('site/news/n563.jpg')}
      <div class="brk a" data-a="pop"><i></i>News · Brief #2 · Thu 17 Dec</div>
      <div class="gap-s"></div>
      <div class="nb-photo flip-card a" data-a="pop" data-t=".05"><div class="flip" data-step=".65">${['n563', 'n560', 'n566', 'n565', 'n561'].map(n => `<img src="site/news/${n}.jpg" alt="">`).join('')}</div></div>
      <div class="h1 a" data-a="up" data-t=".2" style="font-size:112px;margin-top:30px">This week in <span class="mark">Naija 2027</span></div>` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n563.jpg')}
      ${nbTop('1', 'Security', 'Rivers', 'red')}
      ${nbDuo('site/photos/atiku.jpg', 'site/news/n563.jpg', 'Atiku Abubakar (ADC) · Photo released by the ADC campaign, via Premium Times')}
      ${nbHead('A gunfire claim <span class="y">at Atiku\'s rally</span>')}
      ${nbPill('Premium Times · Punch · Channels <span>12 to 14 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n560.jpg')}
      ${nbTop('1', 'Security', 'Nationwide', 'red')}
      ${nbPhoto('site/news/n560.jpg', 'Photo: Daily Trust')}
      ${nbHead('<span class="y">31 deaths</span> from election violence')}
      ${nbPill('KDI via Daily Trust · Amnesty via Daily Post <span>14 Dec</span>')}` },
    { dur: 5, cls: 'nb', cap: true, html: `${nbBg('site/news/n566.jpg')}
      ${nbTop('2', 'Security', 'Armed forces')}
      ${nbPhoto('site/news/n566.jpg', 'Vice-President Kashim Shettima in Lokoja · Photo: Punch', -1)}
      ${nbHead('Soldiers: <span class="y">stay out of politics</span>')}
      ${nbPill('Punch · Premium Times · Channels <span>14 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/photos/tinubu.jpg')}
      ${nbTop('3', 'Campaign', 'APC · ADC')}
      ${nbDuo('site/photos/tinubu.jpg', 'site/photos/atiku.jpg', 'Bola Tinubu (APC) · Atiku Abubakar (ADC)')}
      ${nbHead('Miami trucks, <span class="y">round two</span>')}
      ${nbPill('Premium Times · Tribune · The Sun <span>13 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n557.jpg')}
      ${nbTop('4', 'Party', 'Anambra')}
      ${nbDuo('site/news/n557.jpg', 'site/photos/obi.jpg', 'NDC flag, photo: Premium Times · Peter Obi (NDC)')}
      ${nbHead('Defection <span class="y">or impostor?</span>')}
      ${nbPill('Premium Times · Punch <span>13 & 14 Dec</span>', true)}` },
    { dur: 8, cls: 'nb', cap: true, html: `${nbBg('assets/footage/lagos/0300.jpg')}
      ${nbTop('5', 'On the trail', 'A to Z')}
      <div class="cands" style="gap:12px">
        ${nbRow('site/photos/adebayo.jpg', 'Adewole Adebayo', 'SDP', '#ffd84a', 'Miami trucks “embarrass Nigeria”', 'Abuja', 2.95)}
        ${nbRow('site/photos/atiku.jpg', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'Niger Delta ministry to Port Harcourt', 'Rivers', 6.7)}
        ${nbRow('site/photos/obi.jpg', 'Peter Obi', 'NDC', 'var(--ndc)', 'Reject vote-buying; on to Bauchi', 'Ogun · Bauchi', 10.7)}
        ${nbRow('site/photos/sowore.jpg', 'Omoyele Sowore', 'AAC', '#ff7ab8', 'Wants equal TV airtime', 'ARISE TV row', 16.45)}
        ${nbRow('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', 'Was at the G20; Shettima rallied Yola', 'Miami · Adamawa', 20.3)}
      </div>
      ${nbPill('Punch · BusinessDay · Daily Post', false).replace('<div class="nb-pill', '<div style="font-size:21px;letter-spacing:.02em" class="nb-pill')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n561.jpg')}
      ${nbTop('!', 'Your move', 'INEC', 'gold')}
      ${nbPhoto('site/news/n561.jpg', 'Photo: Daily Trust')}
      ${nbHead('Final register: <span class="y">100.7M voters</span>')}
      ${nbPill('INEC via Daily Trust <span>15 & 16 Dec</span>')}` },
    { dur: 5, cap: true, html: `
      ${footage('abuja', 438, 3, .7, ABJ)}
      <div class="kicker a" data-a="up">Your turn</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Which story matters <span class="mark">most</span> to you?</div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="1.6">Tell us in the comments 👇 Next brief: <b>Saturday 19 Dec</b></div>` },
    sources([
      '<b>Premium Times</b>, 13 & 14 Dec 2026: ADC photos and probe demand; Onanuga on the Miami trucks; Anambra NDC defection; Tinubu to the military',
      '<b>Punch</b>, 12 to 14 Dec 2026: Rivers police statement; ADC two-day pause; NDC on Anambra; Obi in Abeokuta; Adebayo; Sowore',
      '<b>Channels</b>, 12 & 14 Dec 2026: APC campaign on the Rivers attack; Tinubu to the armed forces · <b>The Sun</b>, 13 Dec 2026: ADC petition; lobbying firm claims',
      '<b>Daily Trust</b>, 14 & 16 Dec 2026: KDI report; final register (INEC, 15 Dec); PVC collection; INEC on ballot snatching · <b>Daily Post</b>, 14 Dec 2026: Amnesty; Obi in Bauchi; Shettima in Yola',
      '<b>Tribune</b>, 13 Dec 2026: Atiku camp reply · <b>BusinessDay</b>, 12 Dec 2026: Atiku pledges · Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['news-2026-12-15'] = [
  ['urgent',  "A gunfire claim at Atiku's rally, and a two-day pause. Soldiers told to stay out of politics. And the final voters' register is out. Here's your brief."],
  ['serious', "Number one. Rivers. Atiku's campaign says gunmen fired on his convoy in Port Harcourt on Saturday, and killed two supporters. Rivers police say they got no report of any attack, and found no evidence. The campaign paused campaigning for two days in honour of the dead, and says it will give their names to investigators privately. Tinubu's campaign condemned any attack and asked for arrests, and Obi called for a probe. The deaths have not been independently confirmed."],
  ['serious', 'Zoom out. A monitoring group, KDI, counted thirty-one deaths from election violence this year, up to December sixth. Incidents are up eighty-six point five percent since late October. And Amnesty International says it will publish a list of politicians behind threats and violence.'],
  ['serious', 'Number two. Tinubu has ordered the armed forces to stay strictly apolitical through the election. Speaking through Vice-President Shettima, he said the military must not become an instrument of partisan interests.'],
  ['serious', "Number three. The Miami trucks row isn't over. Tinubu's spokesman, Bayo Onanuga, says Atiku paid an agent one point two million dollars to run the anti-Tinubu campaign in the US. Atiku's camp says, publish the invoice. Neither side has published documents. And the US lobbying firm behind the trucks made new drug-money claims about Tinubu. It published no documents either, and Tinubu has always denied such claims."],
  ['serious', "Number four. Drama in Anambra, Obi's home state. David Chukwudifu says he led the NDC there into Atiku's ADC. The NDC says he's an impostor who was never its chairman, and its state leaders say nobody defected."],
  ['calm',    "Number five. On the trail. Adebayo says the Miami trucks embarrass Nigeria. Atiku promised to move the Niger Delta ministry to Port Harcourt. Obi told an Abeokuta town hall to reject vote-buying, then took his campaign to Bauchi. Sowore wants the same TV airtime as the bigger parties. And while Tinubu was at the G20 in Miami, Shettima took the APC rally to Yola, Atiku's home state."],
  ['urgent',  "Your move. The final voters' register is out: one hundred point seven million voters, after INEC removed over four million invalid registrations. Nearly twenty-nine million of them are aged eighteen to thirty-four. Collect your PVC at your INEC local government office by December thirty-first. Nobody can collect it for you. And if anyone pays you to snatch a ballot box, INEC's advice: tell them to do it themselves."],
  ['hopeful', "That's your brief. Which story matters most to you? Tell us in the comments, and follow, so you don't miss the next one."],
  ['calm',    'The sources are on screen.'],
];

/* ---------------- News brief #3 (Sat 19 Dec, 00:00 WAT). Stories since Brief #2, picked by importance. ---------------- */
window.VIDEOS.push({
  id: 'news-2026-12-19',
  voice: 'eleven',
  title: 'This week in Naija 2027 · Brief #3',
  caption: 'A peace committee counts 23 deaths, a new survey shakes up the race, the Supreme Court settles the NDC case, and a disputed bank account. Nigeria\'s election race in under four minutes. 🇳🇬 Which story matters most to you? Sources: Channels, Punch, Premium Times, Daily Trust, The Sun, Daily Post, Naija News, Tribune, TheCable. Footage: Abuja Drone Boys (Pexels). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria',
  scenes: [
    { dur: 4, cls: 'nb', cap: true, html: `${nbBg('site/news/n593.jpg')}
      <div class="brk a" data-a="pop"><i></i>News · Brief #3 · Sat 19 Dec</div>
      <div class="gap-s"></div>
      <div class="nb-photo flip-card a" data-a="pop" data-t=".05"><div class="flip" data-step=".65">${['n593', 'n595', 'n598', 'n596', 'n600'].map(n => `<img src="site/news/${n}.jpg" alt="">`).join('')}</div></div>
      <div class="h1 a" data-a="up" data-t=".2" style="font-size:112px;margin-top:30px">This week in <span class="mark">Naija 2027</span></div>` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n593.jpg')}
      ${nbTop('1', 'Security', 'Nationwide', 'red')}
      ${nbPhoto('site/news/n593.jpg', 'National Peace Committee meeting · Photo: Channels')}
      ${nbHead('<span class="y">23 killed</span> in 241 incidents')}
      ${nbPill('Peace Committee via Channels · The Sun <span>17 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n596.jpg')}
      ${nbTop('1', 'Security', 'Borno · Kaduna · 22 states', 'red')}
      ${nbDuo('site/news/n579.jpg', 'site/news/n596.jpg', 'Map: Daily Trust · Photo: Punch')}
      ${nbHead('<span class="y">22 states</span> on a Dutch warning list')}
      ${nbPill('Daily Trust · Naija News · Punch <span>16 to 18 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n595.jpg')}
      ${nbTop('2', 'Polls', '774 Elections survey')}
      ${nbPhoto('site/news/n595.jpg', 'Voters in a past election · Photo: Punch', -1)}
      ${nbHead('Tinubu <span class="y">30.8%</span> · Obi <span class="y">20.7%</span> · Atiku <span class="y">16.2%</span>')}
      ${nbPill('774 Elections via Punch · 12,799 adults <span>17 & 18 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n598.jpg')}
      ${nbTop('3', 'Court', 'NDC · ADP · AAC')}
      ${nbDuo('site/news/n598.jpg', 'site/news/n581.jpg', 'NDC flag · Omoyele Sowore (AAC) · Photos: Premium Times')}
      ${nbHead('Supreme Court: <span class="y">NDC stays</span>')}
      ${nbPill('Premium Times · Daily Trust <span>16 to 18 Dec</span>')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n599.jpg')}
      ${nbTop('4', 'Claims', 'NDC · APC · ADC')}
      ${nbDuo('site/news/n599.jpg', 'site/news/n601.jpg', 'Peter Obi (NDC), photo: Premium Times · Nyesom Wike, photo: Channels')}
      ${nbHead('Claims and <span class="y">counterclaims</span>')}
      ${nbPill('Premium Times · Channels · Punch <span>17 & 18 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n600.jpg')}
      ${nbTop('5', 'INEC', 'Results · Register')}
      ${nbPhoto('site/news/n600.jpg', 'INEC chairman Joash Amupitan · Photo: Punch')}
      ${nbHead('e-result sheet is <span class="y">a check</span>')}
      ${nbPill('Punch · The Sun <span>17 & 18 Dec</span>', true)}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n585.jpg')}
      ${nbTop('+', 'On the trail', 'A to Z')}
      <div class="cands" style="gap:12px">
        ${nbRow('site/photos/atiku.jpg', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'New power line; fuel subsidy back', 'Ebonyi', 1.69)}
        ${nbRow('site/photos/makinde.jpg', 'Seyi Makinde', 'APM', '#9fd3ff', 'Visited Barkin Ladi attack victims', 'Plateau', 7.05)}
        ${nbRow('site/photos/obi.jpg', 'Peter Obi', 'NDC', 'var(--ndc)', 'Visited Barkin Ladi survivors', 'Plateau', 7.85)}
        ${nbRow('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', 'APC rally in Kano today', 'Kano', 12.29)}
      </div>
      ${nbPill('Punch · Daily Post · Premium Times · Tribune', false).replace('<div class="nb-pill', '<div style="font-size:21px;letter-spacing:.02em" class="nb-pill')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n383.jpg')}
      ${nbTop('!', 'Your move', 'INEC', 'gold')}
      ${nbPhoto('site/news/n383.jpg', 'Photo: Punch')}
      ${nbHead('<span class="y">13 days</span> to get your PVC')}
      ${nbPill('INEC via Punch · 2023 order via TheCable')}` },
    { dur: 5, cap: true, html: `
      ${footage('abuja', 438, 9, .7, ABJ)}
      <div class="kicker a" data-a="up">Your turn</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Which story matters <span class="mark">most</span> to you?</div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="1.6">Tell us in the comments 👇 Next brief: <b>Monday 21 Dec</b></div>` },
    sources([
      '<b>Channels</b>, 17 & 18 Dec 2026: National Peace Committee (241 incidents, 23 deaths); Wike on the ADC · <b>The Sun</b>, 17 & 18 Dec 2026: Peace Committee; INEC suspends 54 staff',
      '<b>Daily Trust</b>, 16 & 17 Dec 2026: Gwoza clash; ADP candidate suit · <b>Naija News</b>, 17 Dec 2026: Kaduna rally · <b>Daily Post</b>, 16 & 17 Dec 2026: Peace Committee; Makinde in Jos',
      '<b>Punch</b>, 17 & 18 Dec 2026: Netherlands advisory; 774 Elections survey; e-result sheet; Atiku in Ebonyi; NDC on the register; Ribadu and the ADC',
      '<b>Premium Times</b>, 16 to 18 Dec 2026: Supreme Court on the NDC; Obi asset declaration report and APC demand; Sowore trial; Obi in Plateau · <b>Tribune</b>, 18 Dec 2026: Tinubu in Kano',
      '<b>TheCable</b>, Feb 2023: police order keeping vehicles off the roads from 12am to 6pm on election day · Footage: Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['news-2026-12-19'] = [
  ['urgent',  "Twenty-three dead, a new survey that shakes up the race, a Supreme Court ruling, and a disputed bank account. Here's your brief."],
  ['serious', 'Number one. The National Peace Committee, led by former head of state Abdulsalami Abubakar, has counted two hundred and forty-one election-related incidents since August, and twenty-three deaths. Kaduna had the most incidents, then Edo and Lagos.'],
  ['serious', "Zoom in. In Gwoza, Borno, a man died after gunfire around an APC rally. The ADC wants arrests, and the deputy governor's office denies any link. Suspected thugs broke up an ADC rally in Kaduna. And the Netherlands has warned its citizens about violence risk in twenty-two states, and told them to stock up on food, water and cash for election week."],
  ['serious', "Number two. A new survey by Seven-Seven-Four Elections, of nearly thirteen thousand people, puts Tinubu first on thirty point eight percent, Obi on twenty point seven, and Atiku on sixteen point two. It's the first of the three voter surveys in our rank to put Tinubu ahead, and it moved him up to second. Almost a third of people didn't name a candidate, and the cost of living was the biggest worry."],
  ['serious', "Number three. In court. The Supreme Court has upheld the registration of Obi's party, the NDC. That's final: the party stays on the ballot. A court threw out a suit to remove the ADP's candidate, Aliyu Bin Abbas, his lawyer says. And in Sowore's cyberbullying trial, the court closed his defence before he testified. Final addresses are set for January eleventh, five days before the vote."],
  ['serious', "Number four. Claims and counterclaims. Premium Times reports that a bank account Obi declared as Anambra governor doesn't exist, and that the EFCC is looking into it. Tinubu's campaign wants him investigated. Obi's camp had not given a detailed reply by Friday night, and no agency has announced any finding. Wike says the ADC can't name the two supporters it says died going to its Port Harcourt rally. And the ADC wants Ribadu to show the data behind his claim that sixty to seventy percent of security problems are fixed."],
  ['serious', "Number five. INEC. Chairman Joash Amupitan says the electronic result sheet is a way to check results, not a replacement for the paper one. INEC suspended fifty-four staff over registration offences, and handed them to the police. And Obi's party says far more names were removed from its strongholds than from APC areas. INEC says the four million names it removed were invalid."],
  ['calm',    "On the trail. Atiku promised Ebonyi a new power line, and said he'd bring back the fuel subsidy. Makinde and Obi both visited survivors of the Barkin Ladi attacks in Plateau. And Tinubu holds an APC rally in Kano today. Seven opposition parties plan their own rally there on Tuesday."],
  ['urgent',  "Your move. Thirteen days left to collect your PVC, at your INEC local government office, by December thirty-first. Nobody can collect it for you. And in twenty twenty-three, vehicles were kept off the roads until six p.m. on election day, so know where your polling unit is before the day."],
  ['hopeful', "That's your brief. Which story matters most to you? Tell us in the comments, and follow, so you don't miss the next one."],
  ['calm',    'The sources are on screen.'],
];



/* ---------------- News brief #4 (Mon 21 Dec, 00:00 WAT). Stories since Brief #3, picked by importance. ---------------- */
window.VIDEOS.push({
  id: 'news-2026-12-21',
  voice: 'eleven',
  title: 'This week in Naija 2027 · Brief #4',
  caption: 'A shooting claim at a Lagos rally, a Kano trip called off and a deleted post, police move Atiku\'s Kaduna rally, INEC on the electronic result sheet, and Sowore\'s manifesto. 🇳🇬 Which story matters most to you? Sources: Punch, Vanguard, Premium Times, Tribune, Channels. Footage: Abuja Drone Boys (Pexels). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria',
  scenes: [
    { dur: 4, cls: 'nb', cap: true, html: `${nbBg('site/news/n603.jpg')}
      <div class="brk a" data-a="pop"><i></i>News · Brief #4 · Mon 21 Dec</div>
      <div class="gap-s"></div>
      <div class="nb-photo flip-card a" data-a="pop" data-t=".05"><div class="flip" data-step=".65">${['n598', 'n603', 'n614', 'n610', 'n608'].map(n => `<img src="site/news/${n}.jpg" alt="">`).join('')}</div></div>
      <div class="h1 a" data-a="up" data-t=".2" style="font-size:112px;margin-top:30px">This week in <span class="mark">Naija 2027</span></div>` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n598.jpg')}
      ${nbTop('1', 'Security', 'Amuwo-Odofin, Lagos', 'red')}
      ${nbDuo('site/news/n598.jpg', 'site/news/n608.jpg', 'NDC flag, photo: Premium Times · Police chief Olatunji Disu, photo: Punch')}
      ${nbHead('NDC says <span class="y">6 shot</span> at a rally')}
      ${nbPill('Punch · Vanguard <span>19 & 20 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n612.jpg')}
      ${nbTop('2', 'Campaign', 'Kano')}
      ${nbPhoto('site/news/n612.jpg', 'Bola Tinubu (APC) · Photo: Premium Times')}
      ${nbHead('Trip off, then a <span class="y">deleted post</span>')}
      ${nbPill('Premium Times · Punch <span>19 & 20 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n611.jpg')}
      ${nbTop('3', 'Security', 'Kaduna')}
      ${nbDuo('site/news/n611.jpg', 'site/news/n603.jpg', 'Atiku Abubakar (ADC), photo: Punch · Photo: Tribune')}
      ${nbHead('Police ask ADC to <span class="y">move a rally</span>')}
      ${nbPill('Punch <span>19 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n614.jpg')}
      ${nbTop('4', 'INEC', 'Results · Materials')}
      ${nbPhoto('site/news/n614.jpg', 'Photo: Tribune')}
      ${nbHead('e-result sheet: <span class="y">same legal status</span>')}
      ${nbPill('Tribune <span>19 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n613.jpg')}
      ${nbTop('5', 'Promises', 'AAC · Campaign councils')}
      ${nbDuo('site/news/n613.jpg', 'site/news/n610.jpg', 'Omoyele Sowore (AAC), photo: Punch · Photo: Premium Times')}
      ${nbHead('<span class="y">₦500k</span> wage pledge · <span class="y">&lt;20%</span> women')}
      ${nbPill('Punch · Premium Times <span>19 Dec</span>')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n616.jpg')}
      ${nbTop('+', 'On the trail', 'A to Z')}
      <div class="cands" style="gap:12px">
        ${nbRow('site/photos/duke.jpg', 'Donald Duke', 'PRP', '#ff5050', 'Met Obasanjo', 'Abeokuta', 1.5)}
        ${nbRow('site/photos/obi.jpg', 'Peter Obi', 'NDC', 'var(--ndc)', 'Met Obasanjo; account report disputed', 'Abeokuta', 2)}
        ${nbRow('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', 'Accord backs him; Abuja rally Mon', 'Abuja', 14.6)}
      </div>
      ${nbPill('Channels · Premium Times · Tribune · Punch', false).replace('<div class="nb-pill', '<div style="font-size:21px;letter-spacing:.02em" class="nb-pill')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n383.jpg')}
      ${nbTop('!', 'Your move', 'INEC', 'gold')}
      ${nbPhoto('site/news/n383.jpg', 'Photo: Punch')}
      ${nbHead('<span class="y">11 days</span> to get your PVC')}
      ${nbPill('INEC via Punch · Tribune')}` },
    { dur: 5, cap: true, html: `
      ${footage('abuja', 438, 9, .7, ABJ)}
      <div class="kicker a" data-a="up">Your turn</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Which story matters <span class="mark">most</span> to you?</div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="1.6">Tell us in the comments 👇 Next brief: <b>Wednesday 23 Dec</b></div>` },
    sources([
      '<b>Punch</b>, 19 & 20 Dec 2026: NDC says six shot at Amuwo-Odofin rally; police chief on bandit leaders; police ask the ADC to move its Kaduna rally; Sowore manifesto; Presidency deletes Kano post; Accord backs Tinubu; Wike on the Abuja rally',
      '<b>Vanguard</b>, 19 Dec 2026: Amuwo-Odofin rally, NDC and council accounts · <b>Premium Times</b>, 19 & 20 Dec 2026: Tinubu calls off Kano trip; women in campaign councils; editor on the Obi report',
      '<b>Tribune</b>, 18 & 19 Dec 2026: INEC on the electronic result sheet and materials; Obi campaign on his declarations · <b>Channels</b>, 20 Dec 2026: Duke and Obi meet Obasanjo',
      'Footage: Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['news-2026-12-21'] = [
  ['urgent',  "A shooting claim at a Lagos rally, a trip called off by haze, a deleted post, and what INEC says about your result sheet. Here's your brief."],
  ['serious', "Number one. Security. Obi's party, the NDC, says six of its supporters were shot at a rally in Amuwo-Odofin, Lagos, on Saturday, and blames APC thugs. The APC-run council says the NDC's account is one-sided, and that trouble started with aggression and torn-down APC banners. Police haven't commented. And the police chief warned bandit leaders who threaten the vote that they might not be alive on polling day."],
  ['serious', "Number two. Kano. Tinubu called off his Kano trip because of harmattan haze, and Shettima led the APC rally instead. Atiku's camp called the weather an excuse. Then the Presidency deleted a post saying a boy cried because Tinubu didn't come. Some users said he was crying over a stolen phone. In a new video, the boy says he was upset he didn't see Tinubu. Neither account is confirmed."],
  ['serious', "Number three. Kaduna. Police asked the ADC to move Atiku's rally planned for December twenty-first, because the First Lady has her yearly Christmas food event there the same day. Police say her office told them first. The ADC says it will name a new date."],
  ['serious', "Number four. INEC. Chairman Joash Amupitan says the electronic result sheet has the same legal status as the paper one. He says over ninety percent of non-sensitive materials are ready, INEC is buying more BVAS machines, and it wants voting to start at eight-thirty a.m."],
  ['calm',    "Number five. Promises, and who's at the table. Sowore's manifesto promises a five hundred thousand naira minimum wage, the petrol subsidy back, free public education and a million homes. And a Premium Times review found women make up less than twenty percent of the four biggest campaign councils."],
  ['calm',    "On the trail. Duke and Obi held separate early-morning meetings with Obasanjo in Abeokuta. Premium Times' editor stood by its report on Obi's bank account, and Obi's campaign says his forms were accepted without query. And Accord, the Osun governor's party, endorsed Tinubu, who holds an Abuja rally on Monday at five p.m."],
  ['urgent',  "Your move. Eleven days left to collect your PVC, at your INEC local government office, by December thirty-first. Nobody can collect it for you. And INEC wants polls to open at eight-thirty on January sixteenth, so plan to get there early."],
  ['hopeful', "That's your brief. Which story matters most to you? Tell us in the comments, and follow, so you don't miss the next one."],
  ['calm',    'The sources are on screen.'],
];

/* ---------------- News brief #5 (Wed 23 Dec). Stories since Brief #4, picked by importance. ---------------- */
window.VIDEOS.push({
  id: 'news-2026-12-23',
  voice: 'eleven',
  title: 'This week in Naija 2027 · Brief #5',
  caption: 'The Court of Appeal rules against Atiku\'s ticket, eight million fewer young voters, deaths at a campaign stop, and a call to audit the register. 🇳🇬 Which story matters most to you? Tell us in the comments 👇 The ADC says Atiku remains its candidate and is going to the Supreme Court. Claims are marked as claims on screen. Who fired at Rotimi Amaechi\'s convoy, Amnesty International\'s account of the Nsukka rally attack and the APC\'s reply, the two accounts of the Kagara deaths, the claims about Obi\'s asset declarations and Tinubu\'s remarks about Atiku have not been independently confirmed. Sources: Punch; Tribune; The Sun; Premium Times; Channels; Daily Post; Daily Trust. Footage: Abuja Drone Boys (Pexels). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria #PVC',
  scenes: [
    { dur: 4, cls: 'nb', cap: true, html: `${nbBg('site/news/n645.jpg')}
      <div class="brk a" data-a="pop"><i></i>News · Brief #5 · Thu 24 Dec</div>
      <div class="gap-s"></div>
      <div class="nb-photo flip-card a" data-a="pop" data-t=".05"><div class="flip" data-step=".65">${['n645', 'n383', 'n629', 'n627', 'n561'].map(n => `<img src="site/news/${n}.jpg" alt="">`).join('')}</div></div>
      <div class="h1 a" data-a="up" data-t=".2" style="font-size:112px;margin-top:30px">This week in <span class="mark">Naija 2027</span></div>` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n469.jpg')}
      ${nbTop('★', 'Top story', 'Abuja · Rivers', 'red')}
      ${nbDuo('site/news/n645.jpg', 'site/news/n647.jpg', 'Atiku Abubakar, photo: Punch · Amaechi’s car, photo: The Sun')}
      ${nbHead('Court rules against <span class="y">Atiku’s ticket</span>')}
      ${nbPill('Punch · Tribune · The Sun <span>23 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n383.jpg')}
      ${nbTop('1', 'Register', 'INEC figures')}
      ${nbPhoto('site/news/n383.jpg', 'Photo: Punch')}
      ${nbHead('Aged 18–34: <span class="y">8.1M fewer</span>')}
      ${nbPill('Premium Times <span>21 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n627.jpg')}
      ${nbTop('2', 'Register', 'Audit call')}
      ${nbPhoto('site/news/n627.jpg', 'Yiaga Africa briefing · Photo: Channels')}
      ${nbHead('Observers want an <span class="y">audit</span>')}
      ${nbPill('Channels <span>22 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n629.jpg')}
      ${nbTop('3', 'Security', 'Niger · Enugu', 'red')}
      ${nbPhoto('site/news/n629.jpg', 'Photo: Daily Post')}
      ${nbHead('Campaign violence: <span class="y">2 dead</span>')}
      ${nbPill('Daily Post <span>22–23 Dec</span>', true)}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n627.jpg')}
      ${nbTop('+', 'On the trail', 'A to Z')}
      <div class="cands" style="gap:12px">
        ${nbRow('site/photos/atiku.jpg', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'Guard your votes; Yelwata visit', 'Lafia · Benue', 1.4)}
        ${nbRow('site/photos/obi.jpg', 'Peter Obi', 'NDC', 'var(--ndc)', 'Answers asset claims', 'Abuja', 11.9)}
        ${nbRow('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', '"Sold state firms for peanuts"', 'Abuja · ADC replies', 19.9)}
      </div>
      ${nbPill('Punch · Channels · The Sun', true).replace('<div class="nb-pill', '<div style="font-size:21px;letter-spacing:.02em" class="nb-pill')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n561.jpg')}
      ${nbTop('!', 'Your move', 'INEC', 'gold')}
      ${nbPhoto('site/news/n561.jpg', 'Photo: Daily Trust')}
      ${nbHead('<span class="y">7 days</span> to get your PVC')}
      ${nbPill('INEC via Punch · Tribune')}` },
    { dur: 5, cap: true, html: `
      ${footage('abuja', 438, 9, .7, ABJ)}
      <div class="kicker a" data-a="up">Your turn</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Which story matters <span class="mark">most</span> to you?</div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="1.6">Tell us in the comments 👇 Next brief: <b>Friday 25 Dec</b></div>` },
    sources([
      '<b>Punch</b>, <b>The Sun</b> and <b>Tribune</b>, 23 Dec 2026: Court of Appeal judgment, ADC statement, shots at Rotimi Amaechi\'s convoy · <b>Punch</b>, 11 Dec 2026: INEC on party logos on the ballot',
      '<b>Premium Times</b>, 21 & 22 Dec 2026: INEC register figures by age group; Obi\'s asset declarations · <b>Channels</b>, 22 Dec 2026: Yiaga Africa\'s call for an audit',
      '<b>Daily Post</b>, 22 & 23 Dec 2026: Kagara clash; Amnesty International and the Enugu APC on the Nsukka NDC rally',
      '<b>Punch</b>, 21–23 Dec 2026: Atiku in Lafia and Yelwata; Tinubu at Eagle Square; Obi\'s press conference · <b>The Sun</b>, 23 Dec 2026: ADC campaign on privatisation',
      'PVC collection until 31 Dec: INEC via Punch and Tribune · Photo of PVCs: Daily Trust · Footage: Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['news-2026-12-23'] = [
  ['urgent',  "A court rules against Atiku's ticket, eight million fewer young voters, and deaths at a campaign stop. Here's your brief."],
  ['serious', "Top story. On Wednesday, the Court of Appeal upheld the judgment that voids the ADC's leadership, and the primary that Atiku won. The ADC is going to the Supreme Court, and says he's still its candidate. INEC says every party's logo is on the ballot either way. The same day, shots were fired at the convoy of his running mate, Rotimi Amaechi, in Rivers. He was unhurt. It's not clear who did it."],
  ['serious', "Number one. The register. INEC's final list has one hundred point seven million voters, almost eight percent more than in twenty twenty-three. But voters aged eighteen to thirty-four fell by about eight million, to twenty-nine million. They're now twenty-nine percent of the register, down from almost forty."],
  ['serious', "Number two. Election observers Yiaga Africa want an independent audit of that register. INEC removed over four million invalid entries, but Yiaga flagged duplicates, suspected AI-made photos and possible underage voters. It says a quick expert review can finish before January sixteenth, without delaying the vote. The report carries no reply from INEC."],
  ['serious', "Number three. Security. In Kagara, Niger State, a clash during Governor Bago's campaign tour left two people dead, police say. Witnesses say four. And gunshots broke up an NDC rally in Nsukka, Enugu. Amnesty International blames thugs it says were sponsored by the APC. The Enugu APC rejects that, and blames the NDC's own internal disputes. Police say no one was hurt, and they're investigating."],
  ['calm',    "On the trail. Atiku told supporters in Lafia to guard their votes and check INEC's results portal, and visited bereaved families in Yelwata, Benue. Obi answered the asset claims himself: he says the Code of Conduct Bureau cleared his declarations, and he asked his accusers for evidence. And at Eagle Square, Tinubu said Atiku sold state firms for peanuts. Atiku's campaign says his role was only advisory."],
  ['urgent',  "Your move. Seven days left to collect your PVC, at your INEC local government office, by December thirty-first. Nobody can collect it for you."],
  ['hopeful', "That's your brief. Which story matters most to you? Tell us in the comments, and follow, so you don't miss the next one."],
  ['calm',    'The sources are on screen.'],
];


/* ---------------- News brief #6 (Fri 25 Dec, Christmas Day). Stories since Brief #5, picked by importance. ---------------- */
window.VIDEOS.push({
  id: 'news-2026-12-25',
  voice: 'eleven',
  title: 'This week in Naija 2027 · Brief #6',
  caption: 'Two rival leaderships in the ADC, three deaths now confirmed in Kagara, and who would bring back fuel subsidy. 🇳🇬 Which story matters most to you? Tell us in the comments 👇 No PVC collection today or Monday 28 Dec: they are public holidays. The last day is Thursday 31 Dec, at your INEC local government office. Claims are marked as claims on screen. Who fired at Rotimi Amaechi\'s convoy, what happened between him and Charles Wobodo, the Bende clash and the questions about Peter Obi\'s asset forms have not been independently confirmed. In the reports we read, Donald Duke had not replied to Goodluck Jonathan\'s letter. Sources: Punch; Channels; Daily Post; BusinessDay; Tribune; Premium Times; The Sun; Daily Trust. Fuel photo: Nairametrics. Footage: Abuja Drone Boys (Pexels). Full stories on Naija Decides: link in bio. Merry Christmas to everyone celebrating 🎄 #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria #PVC',
  scenes: [
    { dur: 4, cls: 'nb', cap: true, html: `${nbBg('site/news/n658.jpg')}
      <div class="brk a" data-a="pop"><i></i>News · Brief #6 · Fri 25 Dec</div>
      <div class="gap-s"></div>
      <div class="nb-photo flip-card a" data-a="pop" data-t=".05"><div class="flip" data-step=".65">${['site/news/n658', 'assets/brief6/wobodo-amaechi', 'assets/fourp/nozzle', 'assets/brief6/candidates', 'site/news/n561'].map(n => `<img src="${n}.jpg" alt="">`).join('')}</div></div>
      <div class="h1 a" data-a="up" data-t=".2" style="font-size:112px;margin-top:30px">This week in <span class="mark">Naija 2027</span></div>` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n645.jpg')}
      ${nbTop('★', 'Top story', 'ADC · Abuja', 'red')}
      ${nbDuo('site/news/n658.jpg', 'assets/brief6/mark.jpg', 'Nafiu Bala Gombe · David Mark · Photos: Punch').replace('alt="" style="width:50%"', 'alt="" style="width:50%;object-position:66% center"')}
      ${nbHead('One party, <span class="y">two leaderships</span>')}
      ${nbPill('Punch <span>23–24 Dec</span>')}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('site/news/n629.jpg')}
      ${nbTop('1', 'Security', 'Niger: 3 deaths · Rivers · Abia', 'red')}
      ${nbPhoto('assets/brief6/wobodo-amaechi.jpg', 'Charles Wobodo · Rotimi Amaechi · Photo: Channels')}
      ${nbHead('Violence in <span class="y">3 states</span>')}
      ${nbPill('Channels · Daily Post <span>24 Dec</span>', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('assets/fourp/nozzle.jpg')}
      ${nbTop('2', 'Cost of living', 'Fuel subsidy')}
      ${nbPhoto('assets/fourp/nozzle.jpg', 'Photo: Nairametrics')}
      ${nbHead('Would subsidy <span class="y">come back?</span>')}
      ${nbPill('BusinessDay · Tribune · The Sun', true)}` },
    { dur: 6, cls: 'nb', cap: true, html: `${nbBg('assets/brief6/candidates.jpg')}
      ${nbTop('3', 'Money', 'All 18 candidates, A to Z')}
      <div class="nb-photo a" data-a="pop" data-t=".12" style="aspect-ratio:2/1"><img src="assets/brief6/candidates.jpg" alt=""></div>
      ${nbHead('Show us what <span class="y">you own</span>')}
      ${nbPill('Punch · Premium Times <span>23–24 Dec</span>', true)}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n627.jpg')}
      ${nbTop('+', 'On the trail', 'A to Z')}
      <div class="cands" style="gap:12px">
        ${nbRow('site/photos/atiku.jpg', 'Atiku Abubakar', 'ADC', 'var(--adc)', 'Tour paused until Sunday', 'Christmas break', 1.2)}
        ${nbRow('site/photos/duke.jpg', 'Donald Duke', 'PRP', '#ff5050', 'Jonathan: retract or be sued', '2015 claim', 5.8)}
        ${nbRow('site/photos/makinde.jpg', 'Seyi Makinde', 'APM', '#9fd3ff', 'Police question Igboho', 'Threat video', 12.1)}
        ${nbRow('site/photos/tinubu.jpg', 'Bola Tinubu', 'APC', 'var(--apc)', '"Threshold of a golden era"', 'Christmas message', 17.7)}
      </div>
      ${nbPill('Tribune · Premium Times · Punch · The Sun', true).replace('<div class="nb-pill', '<div style="font-size:21px;letter-spacing:.02em" class="nb-pill')}` },
    { dur: 7, cls: 'nb', cap: true, html: `${nbBg('site/news/n561.jpg')}
      ${nbTop('!', 'Your move', 'INEC', 'gold')}
      ${nbPhoto('site/news/n561.jpg', 'Photo: Daily Trust')}
      ${nbHead('No PVCs <span class="y">today or Monday</span>')}
      ${nbPill('Last day: Thu 31 Dec <span>INEC via Daily Trust</span>')}` },
    { dur: 5, cap: true, html: `
      ${footage('abuja', 438, 4, .7, ABJ)}
      <div class="kicker a" data-a="up">Your turn</div>
      <div class="h2 a" data-a="up" data-t=".3" style="font-size:96px">Which story matters <span class="mark">most</span> to you?</div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="1.6">Tell us in the comments 👇 Next brief: <b>Sunday 27 Dec</b></div>
      <div class="body a" data-a="up" data-t="2.6">🎄 Merry Christmas to everyone celebrating</div>` },
    sources([
      '<b>Punch</b>, 23 & 24 Dec 2026: Court of Appeal judgment; ADC trustees on Nafiu Bala Gombe; David Mark\'s Christmas message; Sunday Igboho and the police; SERAP on asset declarations',
      '<b>Channels</b>, 24 Dec 2026: three deaths in Kagara; Charles Wobodo\'s account · <b>Daily Post</b>, 24 Dec 2026: Rivers police investigation; Bende clash',
      '<b>BusinessDay</b>, 24 Dec, and <b>Tribune</b>, 23 Dec 2026: ADC and NDC on fuel subsidy · <b>The Sun</b>, 24 Dec 2026: President Tinubu\'s Christmas message',
      '<b>Premium Times</b>, 23 & 24 Dec 2026: Obi\'s asset declarations; Jonathan\'s letter to Duke · <b>Tribune</b>, 24 Dec 2026: ADC campaign break',
      'Public holidays: Ministry of Interior via Punch and Premium Times, 21 Dec · PVC collection: INEC via Daily Trust, 14 Dec · Footage: Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['news-2026-12-25'] = [
  ['urgent',  "Two rival leaders for one party, a rising death toll, and who'd bring back fuel subsidy. Here's your Christmas brief."],
  ['serious', "Top story. The ADC has two rival leaderships. On Wednesday, the Court of Appeal ruled against the side led by David Mark, which put Atiku forward. A day later, trustees on the other side gave Nafiu Bala Gombe another year as acting chairman. But the same court had said his term ended in October. Mark says the ADC will be on the ballot, and the party is going to the Supreme Court. No date has been reported yet."],
  ['serious', "Number one. Violence. Police now say three people died at Governor Bago's rally in Kagara, Niger State, up from two. In Rivers, they're investigating the shots at Rotimi Amaechi's convoy. The ADC blames some police officers and a council chairman, Charles Wobodo. Wobodo gives a different account, and says Amaechi assaulted him. And in Bende, Abia, police say council office windows were broken after APC and Labour Party supporters clashed."],
  ['calm',    "Number two. Fuel subsidy. President Tinubu ended it in twenty twenty-three. Now the ADC says Atiku would subsidise producing fuel, not the price at the pump. Obi's NDC says it'd bring subsidy back after a study. The reports give no funding plan for either. Tinubu says his reforms are starting to pay off, though not for everyone yet."],
  ['calm',    "Number three. Money. The rights group SERAP wants every presidential candidate to publish what they own and owe before the vote. It says the Constitution doesn't expressly require that, but voters should be able to check. Meanwhile, Obi and Premium Times still disagree about his old asset forms. He says they were checked and cleared."],
  ['calm',    "On the trail. Atiku's campaign is paused for Christmas, and restarts on Sunday. Former president Jonathan wants Duke to take back a claim about the twenty fifteen election, or be sued. Police questioned Sunday Igboho over a video said to threaten Makinde, his lawyer says. And Tinubu's Christmas message says Nigeria is on the threshold of a golden era."],
  ['urgent',  "Your move. There's no PVC collection on public holidays. That's today, and Monday the twenty-eighth. The last day is Thursday, December thirty-first, at your INEC local government office. Go yourself. Nobody can collect it for you."],
  ['hopeful', "That's your brief. Which story matters most to you? Tell us in the comments, and follow, so you don't miss the next one."],
  ['calm',    'The sources are on screen.'],
];


/* Brief #6, short version: only the stories already voiced (top story + security). Backup if the full one can't be voiced in time. */
{ const full = window.VIDEOS.find(v => v.id === 'news-2026-12-25'), s = full.scenes, n = window.NARRATION['news-2026-12-25'];
  window.VIDEOS.push({ id: 'news-2026-12-25-short', voice: 'eleven', title: full.title,
    caption: "Two rival leaderships in the ADC, and three deaths now confirmed in Kagara. 🇳🇬 Which story matters most to you? Tell us in the comments 👇\n\n🗳️ No PVC collection today or Monday 28 Dec: they are public holidays. The last day is Thursday 31 Dec, at your INEC local government office.\n\nClaims are marked as claims on screen. Who fired at Rotimi Amaechi's convoy, what happened between him and Charles Wobodo, and the Bende clash have not been independently confirmed.\n\nSources: Punch; Channels; Daily Post; Daily Trust. Footage: Abuja Drone Boys (Pexels).\n\nFull stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #Nigeria #PVC",
    scenes: [s[1], s[2],
      { ...s[7], html: s[7].html.replace('<div class="gap"></div>', '<div class="gap-s"></div><div class="card gold a" data-a="up" data-t="1"><div class="small">Voter cards</div><div class="h3">No collection today or Monday</div><div class="small">Last day: Thu 31 Dec · INEC via Daily Trust</div></div><div class="gap-s"></div>') },
      sources([
        '<b>Punch</b>, 23 & 24 Dec 2026: Court of Appeal judgment; ADC trustees on Nafiu Bala Gombe; David Mark\'s Christmas message',
        '<b>Channels</b>, 24 Dec 2026: three deaths in Kagara; Charles Wobodo\'s account · <b>Daily Post</b>, 24 Dec 2026: Rivers police investigation; Bende clash',
        'Public holidays: Ministry of Interior via Punch and Premium Times, 21 Dec · PVC collection: INEC via Daily Trust, 14 Dec · Footage: Abuja Drone Boys (Pexels)',
      ])] });
  window.NARRATION['news-2026-12-25-short'] = [n[1], n[2], n[7], n[8]]; }

/* <nx> */
/* ================= LAST 48 HOURS: our green news look at full screen (Brief #6 on). See "LAST 48 HOURS" in studio.css. =================
   Every scene is a run of shots; say = the narrator's words a shot (or a highlight) appears on.
   ph() photo · duo2() two people · bands() several photos · stack() several outlets' headlines · art() one real article, quote highlighted.
   Articles come from assets/art (tools/clip-articles.cjs), word for word. */
const B4 = 'assets/b48/';
const ART_ = () => window.ART || {};
const OUTLET = { 'punchng.com': 'punch', 'thesun.ng': 'sun', 'dailypost.ng': 'dailypost', 'tribuneonlineng.com': 'tribune', 'businessday.ng': 'businessday', 'dailytrust.com': 'dailytrust', 'www.channelstv.com': 'channels' };
const nxAt = o => (o.say ? ` data-say="${o.say.replace(/'/g, '&#39;')}"` : '') + (o.t !== undefined ? ` data-t="${o.t}"` : '');
const nxLow = o => (o.name || o.head || o.pill ? `<div class="low">${o.name ? `<div class="nm" data-in="up" data-i="0">${o.name}${o.role ? `<small>${o.role}</small>` : ''}</div>` : ''}${o.head ? `<div class="nb-head${o.xl ? ' xl' : ''}" data-in="up" data-i="${o.name ? 1 : 0}">${o.head}</div>` : ''}${o.pill ? `<div class="nb-pill${o.claim ? ' claim' : ''}" data-in="up" data-i="2">${o.claim ? 'Claim · ' : ''}${o.pill}</div>` : ''}</div>` : '');
const PIC_H = { mark: [900, 230], gombe: [980, 190], gombe2: [1080, 120], jonathan: [960, 200], obi2: [980, 200], bago: [1080, 140], makinde: [1120, 110], amaechi: [1120, 110], supreme: [640, 330], tinubu2: [1160, 90], pvc: [980, 190], igboho: [1080, 200], obi: [1190, 130], tinubu3: [1180, 140], atiku: [1200, 110], atiku2: [1200, 110], car: [1330, 0] };
/* Logos and signs: shown whole, full width, no zoom. */
const STILL = { adc: 569, apclp: 648, serap: 567, inec: 607 };
const nxBk = img => `<div class="bk"><img src="${img}" alt=""></div>`;
const nxShot = (kind, body, o) => `<div class="shot ${kind}"${nxAt(o)}>${body}${nxLow(o)}${o.credit ? `<div class="pc">${o.credit}</div>` : ''}</div>`;
const ph = (img, o0 = {}) => { const f = img.split('/').pop().slice(0, -4), st = STILL[f], d = st ? [st, 350] : PIC_H[f], o = d && (st || !o0.h) && d[1] ? { ...o0, h: d[0], y: d[1] } : o0; return nxShot('photo', `${nxBk(img)}<div class="pic${st ? ' still' : o.h ? ' mid' : ''}" style="${o.h ? `--h:${o.h}px;` : ''}${o.y !== undefined ? `--y:${o.y}px` : ''}"><img src="${img}" alt="" style="object-position:${o.pos || 'center'}"></div>`, o); };
const duo2 = (a, b, o = {}) => nxShot('duo', `${nxBk(a)}<div class="half l"><img src="${a}" alt="" style="object-position:${o.pa || 'center'}"></div><div class="half r"><img src="${b}" alt="" style="object-position:${o.pb || 'center'}"></div><svg class="slash" viewBox="0 0 1080 1040"><path d="M626 0L452 1040" stroke="#3dff9a" stroke-width="12"/></svg>`, o);
const bands = (list, o = {}) => { const h = Math.floor((o.h || 980) / list.length); return nxShot('bands', `${nxBk(list[0][0])}${list.map(([img, label, pos], i) => `<div class="band" data-in="${i % 2 ? 'right' : 'left'}" data-i="${i}"${o.says && o.says[i] ? ` data-say="${o.says[i].replace(/'/g, '&#39;')}"` : ''} style="top:${320 + i * h}px;height:${h}px"><img src="${img}" alt="" style="object-position:${pos || 'center'}">${label ? `<b>${label}</b>` : ''}</div>`).join('')}`, o); };
const ONAME = { 'www.noi-polls.com': 'NOIPolls', 'www.thestar.ng': 'The Star','newtelegraphng.com': 'New Telegraph',  'www.nigeriainfo.fm': 'Nigeria Info FM', 'www.premiumtimesng.com': 'Premium Times', 'blueprint.ng': 'Blueprint', 'www.thisdaylive.com': 'ThisDay', 'factcheckhub.com': 'FactCheckHub', 'factcheckafrica.net': 'FactCheckAfrica', 'thenicheng.com': 'TheNiche' };
const mast = (a, d) => { const h = new URL(a.url).host, k = OUTLET[h]; return `<div class="mast">${k ? `<img src="assets/art/logo-${k}.png" alt="">` : `<b>${ONAME[h]}</b>`}<span>${/[a-z]/i.test(d) ? d : `${d} December 2026`}</span></div>`; };
const hdImg = (k, a, w = 930, mh = 999) => { const z = Math.min(w / a.h[0], .9, mh / a.h[1]); return `<img class="hd" src="assets/art/${k}-h.jpg" alt="" style="width:${Math.round(a.h[0] * z)}px;height:${Math.round(a.h[1] * z)}px">`; };
/* stack: [[key, day], ...] */
const stack = (list, o = {}) => nxShot('stack', `${nxBk(o.bk)}${list.map(([k, d, say], i) => { const a = ART_()[k]; return a ? `<div class="clip" data-in="drop" data-i="${i}" data-r="${[-1.4, 1.1, -.8, 1.3][i % 4]}"${say ? ` data-say="${say.replace(/'/g, '&#39;')}"` : ''} style="top:${(o.top || 322) + i * (o.gap || 300)}px">${mast(a, d)}${hdImg(k, a, 900, 196)}</div>` : ''; }).join('')}`, o);
/* art: key, day, quote number, hl = words on which the highlighter starts */
const art = (k, d, q, o = {}) => { const a = ART_()[k]; if (!a) return ''; const p = a.q[q - 1]; return nxShot('art', `${nxBk(o.bk)}<div class="paper${o.head ? ' hd2' : ''}${o.head && o.pill ? ' hd3' : ''}">${mast(a, d)}<div class="col"${o.hl ? ` data-say="${o.hl.replace(/'/g, '&#39;')}"` : ''}>${hdImg(k, a)}<div class="par" style="height:${Math.round(930 * p.size[1] / p.size[0])}px"><img src="assets/art/${k}-${q}.jpg" alt="">${p.lines.map(([x, y, w, h]) => `<i class="mk" style="left:${(x * 100 - .6).toFixed(2)}%;top:${(y * 100 - h * 8).toFixed(2)}%;width:${(w * 100 + 1.2).toFixed(2)}%;height:${(h * 116).toFixed(2)}%"></i>`).join('')}</div></div></div>`, o); };
const nx = (num, tag, sub, cls, shots, x = {}) => ({ dur: 6, cls: 'nx', cap: true, html: `<div class="nx-shots${num ? '' : ' open'}">${shots.join('')}</div>${num ? `<div class="nx-top">${nbTop(num, tag, sub, cls)}</div>` : ''}${x.html || ''}`, ...x.scene });
const F18K = ['abbas', 'adebayo', 'adebisi', 'adenuga', 'agada', 'atiku', 'duke', 'kyusuf', 'makinde', 'nkem', 'nwanyanwu', 'obi', 'okereke', 'okwori', 'omo-aje', 'onor', 'sowore', 'tinubu'];
const f18 = (o = {}) => nxShot('faces', `<div class="f18">${F18K.map(k => `<img src="site/photos/${k}.jpg" alt="">`).join('')}</div>`, o);
/* The opening title: 48 counts up over the pictures of the last two days. */
const t48 = (say, dates, imgs) => `<div class="shot"${nxAt({ say })}><div class="wall"><div class="flip" data-step=".34">${imgs.map(i => `<img src="${i}" alt="">`).join('')}</div></div><div class="t48"><div data-in="up">The last</div><div class="n"><span data-a="count" data-say="${say.replace(/'/g, '&#39;')}" data-d="1.5" data-from="0" data-to="48">48</span></div><div class="h" data-in="up" data-i="2">hours</div></div><div class="low" style="bottom:640px"><div class="nb-pill" data-in="up" data-i="4">${dates}</div></div></div>`;

window.VIDEOS.push({
  id: 'news-2026-12-25-48h',
  voice: 'eleven',
  title: 'The last 48 hours · Brief #6',
  get caption() { return window.VIDEOS.find(v => v.id === 'news-2026-12-25').caption; },
  scenes: [
    nx('', '', '', '', [
      ph(B4 + 'car.jpg', { xl: 1, head: 'What happened to <span class="y">this car?</span>', credit: 'Photo: The Sun', pos: '46% center' }),
      duo2(B4 + 'gombe.jpg', B4 + 'mark.jpg', { say: "Who's really leading", xl: 1, head: 'Who’s really leading <span class="y">the ADC?</span>', credit: 'Photos: Punch, Tribune', pa: '66% center', pb: '57% center' }),
      ph(B4 + 'pump.jpg', { say: 'And could fuel', xl: 1, head: 'Could fuel subsidy <span class="y">come back?</span>', credit: 'Photo: Nairametrics', pos: '64% center' }),
      t48("Here's what happened", 'Wed 23 to Thu 24 December', ['tinubu', 'car', 'atiku', 'police', 'obi2', 'gombe', 'pvc', 'makinde', 'supreme', 'duke'].map(k => B4 + k + '.jpg')),
    ]),
    nx('★', 'Top story', 'ADC · Abuja', 'red', [
      duo2(B4 + 'gombe.jpg', B4 + 'mark.jpg', { head: 'One party, <span class="y">two leaderships</span>', name: 'Nafiu Bala Gombe &nbsp;|&nbsp; David Mark', credit: 'Photos: Punch, Tribune', pa: '66% center', pb: '57% center' }),
      stack([['appeal', 23], ['sunapp', 23], ['adcsc', 23]], { say: 'On Wednesday', bk: B4 + 'supreme.jpg', gap: 318 }),
      ph(B4 + 'mark.jpg', { say: 'against the side led', name: 'David Mark', head: 'Court ruled <span class="y">against his side</span>', credit: 'Photo: Tribune', pos: '62% center' }),
      ph(B4 + 'atiku.jpg', { say: 'which put Atiku', name: 'Atiku Abubakar', role: 'His side’s candidate for president', credit: 'Photo: Punch', pos: '44% center' }),
      ph(B4 + 'gombe.jpg', { say: 'A day later', name: 'Nafiu Bala Gombe', role: 'Acting chairman, the other side', credit: 'Photo: Punch', pos: '62% center' }),
      art('bot', 24, 1, { say: 'gave Nafiu', hl: 'another year', bk: B4 + 'gombe2.jpg' }),
      art('appeal', 23, 2, { say: 'But the same court', hl: 'his term ended', bk: B4 + 'gombe2.jpg' }),
      ph(B4 + 'adc.jpg', { say: 'Mark says', name: 'David Mark says', head: 'The ADC <span class="y">will be on the ballot</span>', h: 640, y: 330 }),
      art('adcsc', 23, 1, { say: 'and the party is going', hl: 'to the Supreme Court', bk: B4 + 'supreme.jpg' }),
      ph(B4 + 'supreme.jpg', { say: 'No date', head: 'No date <span class="y">reported yet</span>', name: 'Supreme Court', credit: 'Photo: Punch', pos: '47% center' }),
    ]),
    nx('1', 'Violence in three states', 'Niger · Rivers · Abia', 'red', [
      bands([[B4 + 'police.jpg', 'Niger', '50% 30%'], [B4 + 'car.jpg', 'Rivers', '50% 62%'], [B4 + 'apclp.jpg', 'Abia']], { credit: '' }),
      ph(B4 + 'bago.jpg', { say: 'three people died', name: 'Governor Umaru Bago', role: 'The deaths were at his rally in Kagara', head: 'Police now say <span class="y">3 died</span>', pill: 'Channels <span>24 Dec</span>', credit: 'Photo: Daily Post', pos: '56% center' }),
      art('kagara', 22, 1, { say: 'in Kagara', hl: 'Niger State', bk: B4 + 'police.jpg' }),
      ph(B4 + 'car.jpg', { say: 'In Rivers', name: 'Rivers State', role: 'A car in Rotimi Amaechi’s convoy', credit: 'Photo: The Sun', pos: '46% center' }),
      art('probe', 24, 1, { say: "they're investigating", hl: 'investigating the shots', bk: B4 + 'amaechi.jpg' }),
      ph(B4 + 'amaechi.jpg', { say: 'Rotimi', name: 'Rotimi Amaechi', role: 'Atiku’s running mate, ADC', credit: 'Photo: Daily Post', pos: '48% center' }),
      art('probe', 24, 2, { say: 'The ADC blames', hl: 'blames some', bk: B4 + 'amaechi.jpg', claim: 1, pill: 'by the ADC' }),
      ph('assets/brief6/wobodo-amaechi.jpg', { say: 'Charles Wobodo', name: 'Charles Wobodo &nbsp;|&nbsp; Rotimi Amaechi', head: 'He tells it <span class="y">differently</span>', credit: 'Photo: Channels', h: 640, y: 330 }),
      art('wob', 24, 1, { say: 'and says Amaechi', hl: 'Amaechi assaulted', bk: 'assets/brief6/wobodo-amaechi.jpg', claim: 1, pill: 'by Charles Wobodo' }),
      ph(B4 + 'apclp.jpg', { say: 'And in Bende', name: 'Bende, Abia State', head: 'APC and LP <span class="y">supporters clash</span>', credit: 'Photo: Daily Post', h: 640, y: 330 }),
      art('bende', 24, 1, { say: 'council office windows', hl: 'windows were broken', bk: B4 + 'apclp.jpg', claim: 1, pill: 'by Abia police' }),
    ]),
    nx('2', 'Fuel subsidy', 'Could it come back?', '', [
      ph(B4 + 'pump.jpg', { head: 'Could it <span class="y">come back?</span>', credit: 'Photo: Nairametrics', pos: '64% center' }),
      ph(B4 + 'tinubu.jpg', { say: 'President Tinubu', name: 'Bola Tinubu', role: 'President, APC candidate', head: 'He ended it <span class="y">in 2023</span>', credit: 'Photo: Daily Trust', pos: '52% center' }),
      ph(B4 + 'atiku2.jpg', { say: 'Now the ADC', name: 'Atiku Abubakar', role: 'ADC', credit: 'Photo: Daily Trust', pos: '50% center' }),
      art('atsub', 24, 1, { say: 'would subsidise producing', hl: 'producing fuel', bk: B4 + 'atiku2.jpg' }),
      ph(B4 + 'obi.jpg', { say: "Obi's NDC", name: 'Peter Obi', role: 'NDC', credit: 'Photo: Daily Post', pos: '54% center' }),
      art('ndcsub', 23, 1, { say: "it'd bring", hl: 'after a study', bk: B4 + 'obi.jpg' }),
      ph('assets/fourp/market.jpg', { say: 'The reports give', head: 'Who pays? <span class="y">No plan given</span>', name: 'ADC and NDC', role: 'In the reports we read', credit: 'Photo: Nairametrics', pos: '40% center' }),
      ph(B4 + 'tinubu2.jpg', { say: 'Tinubu says his reforms', name: 'Bola Tinubu', role: 'APC', head: 'Reforms <span class="y">starting to pay off</span>', claim: 1, pill: 'his Christmas message', credit: 'Photo: The Sun', pos: '46% center' }),
      art('xmas', 24, 1, { say: 'though not for', hl: 'though not for', bk: B4 + 'tinubu2.jpg' }),
    ]),
    nx('3', 'Money', 'What do they own?', 'gold', [
      f18({ name: 'All 18 candidates', head: 'Show us <span class="y">what you own</span>' }),
      art('serap', 24, 1, { say: 'SERAP wants', hl: 'to publish', bk: B4 + 'serap.jpg' }),
      art('serap', 24, 2, { say: 'It says the', hl: "doesn't expressly", bk: B4 + 'serap.jpg' }),
      ph(B4 + 'serap.jpg', { say: 'but voters', name: 'SERAP says', head: 'Voters should be <span class="y">able to check</span>', h: 620, y: 330 }),
      ph(B4 + 'obi2.jpg', { say: 'Meanwhile', name: 'Peter Obi', role: 'NDC', head: 'Still disagrees with <span class="y">Premium Times</span>', credit: 'Photo: Punch', pos: '58% center' }),
      art('obi', 23, 1, { say: 'He says they were', hl: 'checked and cleared', bk: B4 + 'obi2.jpg', claim: 1, pill: 'by Peter Obi' }),
    ]),
    nx('4', 'On the trail', 'Atiku · Duke · Makinde · Tinubu', '', [
      ph(B4 + 'atiku3.jpg', { name: 'Atiku Abubakar', role: 'ADC', head: 'On a break <span class="y">until Sunday</span>', credit: 'Photo: Punch', pos: '56% center' }),
      ph(B4 + 'jonathan.jpg', { say: 'Former president', name: 'Goodluck Jonathan', role: 'Former president', credit: 'Photo: Punch', pos: '46% center' }),
      ph(B4 + 'duke.jpg', { say: 'Duke to take', name: 'Donald Duke', role: 'PRP', credit: 'Photo: Punch', h: 860, y: 280, pos: '55% center' }),
      art('jona', 23, 1, { say: 'about the twenty', hl: 'about the twenty', bk: B4 + 'jonathan.jpg' }),
      ph(B4 + 'igboho.jpg', { say: 'Police questioned', name: 'Sunday Igboho', role: 'Questioned by police in Oyo', credit: 'Photo: Punch', pos: '45% center' }),
      ph(B4 + 'makinde.jpg', { say: 'threaten Makinde', name: 'Seyi Makinde', role: 'APM', credit: 'Photo: Daily Post', pos: '54% center' }),
      art('igboho', 24, 1, { say: 'his lawyer says', hl: 'his lawyer says', bk: B4 + 'igboho.jpg' }),
      ph(B4 + 'tinubu3.jpg', { say: "And Tinubu's", name: 'Bola Tinubu', role: 'APC', credit: 'Photo: Daily Trust', pos: '66% center' }),
      art('xmas', 24, 2, { say: 'says Nigeria is', hl: 'the threshold', bk: B4 + 'tinubu3.jpg' }),
    ]),
    nx('!', 'Your move', 'INEC voter cards', 'gold', [
      ph(B4 + 'pvc.jpg', { head: 'No PVCs <span class="y">today or Monday</span>', credit: 'Photo: Daily Trust' }),
      art('hol', 21, 1, { say: "That's today", hl: "That's today", bk: B4 + 'pvc.jpg' }),
      art('pvc', 18, 1, { say: 'The last day', hl: 'Thursday', bk: B4 + 'inec.jpg' }),
      ph(B4 + 'inec.jpg', { say: 'at your INEC', name: 'Where', head: 'Your INEC <span class="y">local govt office</span>', h: 640, y: 320 }),
      ph(B4 + 'pvc.jpg', { say: 'Go yourself', head: 'Go yourself. <span class="y">Nobody can collect it for you</span>', credit: 'Photo: Daily Trust', pos: '70% center' }),
    ]),
    nx('?', 'Your turn', 'Comment the number', '', [
      `<div class="shot">${nxBk(B4 + 'tinubu3.jpg')}${[['★', 'red', 'Who leads the ADC?', 'supreme.jpg', '50% 40%'], ['1', 'red', 'Violence', 'car.jpg', '50% 60%'], ['2', '', 'Fuel subsidy', 'pump.jpg', '50% 45%'], ['3', 'gold', 'What they own', 'serap.jpg', '50% 50%']].map(([n, c, t, i, pos], j) => `<div class="pick" data-in="${j % 2 ? 'right' : 'left'}" data-i="${j}" style="top:${326 + j * 236}px;height:236px"><img src="${B4 + i}" alt="" style="object-position:${pos}"><div><span class="nb-num ${c}">${n}</span>${t}</div></div>`).join('')}</div>`,
    ]),
    sources([
      '<b>Punch</b>, 23 & 24 Dec 2026: Court of Appeal judgment; ADC trustees on Nafiu Bala Gombe; David Mark; Obi on his asset forms; SERAP; Sunday Igboho · <b>The Sun</b>, 23 & 24 Dec: Court of Appeal; Amaechi\'s convoy; Tinubu\'s Christmas message',
      '<b>Channels</b>, 24 Dec: three deaths in Kagara; Charles Wobodo · <b>Daily Post</b>, 22 to 24 Dec: Kagara; Rivers police; Bende; Jonathan and Duke',
      '<b>BusinessDay</b>, 24 Dec, and <b>Tribune</b>, 23 Dec: ADC and NDC on fuel subsidy · <b>Tribune</b>, 23 & 24 Dec: ADC appeal; campaign break · <b>Premium Times</b>, 23 & 24 Dec: Obi\'s asset forms',
      'Public holidays: Punch, 21 Dec · Voter cards: INEC via Daily Trust, 18 Dec · Articles are shown as published, highlights are ours',
    ]),
  ],
});
window.NARRATION['news-2026-12-25-48h'] = [
  ['urgent', "What happened to this car? Who's really leading the ADC? And could fuel subsidy come back? Here's what happened in the last forty-eight hours."],
  ...window.NARRATION['news-2026-12-25'].slice(1),
];
/* </nx> */

/* ---------------- Did you know? Young voters (13 Dec, 19:00 WAT). No candidates: register facts only. ---------------- */
window.VIDEOS.push({
  id: 'dyk-youth-register',
  voice: 'eleven',
  title: 'Did you know? 29.8 million young voters',
  caption: 'Did you know? 29.8 million registered voters are aged 18 to 34. That is more than 3x the 8.8 million votes that won in 2023. But the youth share of the register fell from 39.7% to 28.8%. Collect your PVC at your INEC local government office by 31 Dec, then vote on 16 January. Sources: INEC via BusinessPost (Oct 2026), Leadership via allAfrica (Jul 2026), Naija News (Nov 2026). Full facts on Naija Decides: link in bio. 🇳🇬 #Nigeria2027 #NigeriaDecides2027 #GenZ #PVC #INEC',
  scenes: [
    { dur: 4, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 2, .7, LAG)}
      <div class="dyk-tag a" data-a="pop">Did you know?</div>
      <div class="gap"></div>
      <div class="dyk-num a" data-a="count" data-to="29777576" data-t=".3"></div>
      <div class="h2 a" data-a="up" data-t="1.1">registered voters are aged <span class="mark">18 to 34</span></div>
      <div class="sub a" data-a="up" data-t="1.6">INEC, October 2026</div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n323.jpg')}
      <div class="dyk-shade"></div>
      <div class="kicker a" data-a="up">New voters this year</div>
      <div class="dyk-big a" data-a="pop" data-t="3.2"><span class="y">2</span> in <span class="y">3</span></div>
      <div class="h2 a" data-a="up" data-t="3.6">were aged 18 to 34</div>
      <div class="gap-s"></div>
      ${people(67, 3.9)}
      <div class="sub a" data-a="up" data-t="4.4">67.4% of new registrants · INEC, July 2026</div>` },
    { dur: 7, cap: true, cls: 'capd', html: `
      <div class="kicker a" data-a="up">If they all voted</div>
      <div class="dyk-vs">
        <div class="dyk-row sm a" data-a="left" data-t=".3"><div class="dyk-n"><span class="a" data-a="count" data-to="29.8" data-dec="1" data-t=".4" data-suf="M"></span></div><div class="body">young voters<br><b>aged 18–34</b></div></div>
        <div class="dyk-bar"><i class="a" data-a="bar" data-w="100" data-t=".6"></i></div>
        <div class="dyk-row sm a" data-a="left" data-t="3.2"><div class="dyk-n red"><span class="a" data-a="count" data-to="8.79" data-dec="2" data-t="3.3" data-suf="M"></span></div><div class="body">votes <b>won it</b><br>in 2023</div></div>
        <div class="dyk-bar"><i class="a red-bg" data-a="bar" data-w="29.5" data-t="3.5"></i></div>
      </div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="4.8"><span class="stamp amber">More than 3×</span></div>
      <div class="sub a" data-a="up" data-t="5.4" style="margin-top:60px">INEC: 29,777,576 voters aged 18–34 · 2023 winner: 8,794,726 votes</div>` },
    { dur: 8, cap: true, cls: 'capd', html: `
      ${footage('abuja', 438, 1, .6, ABJ)}
      <div class="kicker a red" data-a="up">But our share is shrinking</div>
      <div class="dyk-vs">
        <div class="dyk-row sm a" data-a="left" data-t="3"><div class="dyk-n"><span class="a" data-a="count" data-to="39.7" data-dec="1" data-t="3.1" data-suf="%"></span></div><div class="body">of voters<br>in <b>2023</b></div></div>
        <div class="dyk-bar"><i class="a" data-a="bar" data-w="100" data-t="3.3"></i></div>
        <div class="dyk-row sm a" data-a="left" data-t="5.6"><div class="dyk-n red"><span class="a" data-a="count" data-to="28.8" data-dec="1" data-t="5.7" data-suf="%"></span></div><div class="body">of voters<br><b>now</b></div></div>
        <div class="dyk-bar"><i class="a red-bg" data-a="bar" data-w="72.5" data-t="5.9"></i></div>
      </div>
      <div class="gap-s"></div>
      <div class="body a" data-a="up" data-t="8.2">INEC: mostly ageing. Many 2023 voters are now <b>35+</b>.</div>` },
    { dur: 6, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 9, 1, LAG)}
      <div class="kicker a" data-a="up">16 January 2027</div>
      <div class="h1 a" data-a="up" data-t=".2">The numbers are there.<br><span class="mark">Only votes count.</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="3.4"><div class="small">Collect your PVC by 31 Dec</div><div class="h3">Your INEC local government office</div></div>
      <div class="gap-s"></div>
      <div class="a" data-a="stamp" data-t="9.2"><span class="stamp green">Vote · 16 January</span></div>` },
    sources([
      '<b>INEC</b> chairman Joash Amupitan, 100 days to the election, via <b>BusinessPost</b>: 29,777,576 voters aged 18–34 (28.79%)',
      '<b>INEC</b> CVR figures via <b>Leadership</b>/<b>allAfrica</b>, 27 Jul 2026: 67.43% of new registrants aged 18–34',
      '<b>INEC</b> via <b>Naija News</b>, 3 Nov 2026: youth share 39.65% in 2023; drop mostly due to ageing',
      '<b>INEC</b>: 2023 presidential result, winner 8,794,726 votes',
      'Photo: PVCs (as published with an INEC story). Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['dyk-youth-register'] = [
  ['urgent',  'Did you know? Almost thirty million registered voters in Nigeria are aged eighteen to thirty-four.'],
  ['serious', "And in INEC's registration figures from July, two in every three new voters were young people."],
  ['fired',   "If they all voted, that's more than three times the eight point eight million votes that won the presidency in twenty twenty-three."],
  ['serious', "But the youth share of the register has dropped, from almost forty percent in twenty twenty-three to under twenty-nine percent now. INEC says that's mostly because many young voters from last time have turned thirty-five."],
  ['urgent',  'The numbers are there. But only votes count. Collect your voter card at your INEC local government office by December thirty-first, then vote on January sixteenth. Tag a friend who needs to see this.'],
  ['calm',    'The sources are on screen.'],
];
/* ---------------- Did you know? How a candidate wins (15 Dec, 19:00 WAT). No candidates: constitution and court rulings only. ---------------- */
window.VIDEOS.push({
  id: 'how-to-win',
  voice: 'eleven',
  title: 'Did you know? Most votes isn’t enough',
  caption: "Getting the most votes is not enough to become Nigeria's president. 🇳🇬 Rule 1: the most votes nationwide. Rule 2: at least 25% of the votes in two-thirds of the 36 states and Abuja (24⅔ of 37). Nobody passes both? A runoff within 7 days. It hasn't happened since 1999. Collect your PVC at your INEC local government office by 31 Dec, then vote on 16 January. Sources: 1999 Constitution, s.134 and s.179; Supreme Court, Awolowo v Shagari (1979); Presidential Election Petition Court and Supreme Court (Sept and Oct 2023) via Daily Trust and Legit.ng; Legit.ng (Dec 2026). Full facts on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #GenZ #INEC #Nigeria",
  scenes: [
    { dur: 5, cap: true, cls: 'capd', html: `
      ${footage('abuja', 438, 3, .7, ABJ)}
      <div class="dyk-tag a" data-a="pop">Did you know?</div>
      <div class="gap"></div>
      <div class="h1 a" data-a="up" data-t=".3">Most votes<br><span class="mark">isn’t enough</span></div>
      <div class="gap-s"></div>
      <div class="sub a" data-a="up" data-t="4.4">How Nigeria picks a president · 16 Jan 2027</div>` },
    { dur: 6, cap: true, cls: 'capd', html: `
      <div class="kicker a" data-a="up">Rule 1</div>
      <div class="h2 a" data-a="up" data-t="1.4">The most votes<br><span class="mark">nationwide</span></div>
      <div class="gap"></div>
      <div class="body a" data-a="up" data-t="4.2">Not more than half of all votes. Just <b class="hl">more than each of the other 17.</b></div>
      <div class="gap"></div>
      <div class="dyk-row sm a" data-a="left" data-t="6.2"><div class="dyk-n"><span class="a" data-a="count" data-to="18" data-t="6.3"></span></div><div class="body">candidates<br><b>on the ballot</b></div></div>` },
    { dur: 12, cap: true, cls: 'capd', html: `
      <div class="kicker a" data-a="up">Rule 2 · The spread rule</div>
      <div class="h3 a" data-a="up" data-t="2.8">At least <span class="gold">25%</span> of the votes in <span class="gold">⅔</span> of the 36 states + Abuja</div>
      <div class="gap-s"></div>
      <div class="a" data-a="up" data-t="6.6"><div class="w37 a" data-a="people" data-t="16.7" data-d="2.2" data-n="24">${'<i></i>'.repeat(24)}<i class="part"><b class="a" data-a="bar" data-w="66.7" data-t="19.85" data-d=".9"></b></i>${'<i></i>'.repeat(12)}</div></div>
      <div class="w37-row">
        <div class="w37-n a" data-a="pop" data-t="18.9">24⅔ <small>of 37</small></div>
        <div class="small a" data-a="up" data-t="10.4">Abuja counts like any state<br>Supreme Court, Oct 2023</div>
      </div>` },
    { dur: 12, cap: true, cls: 'capd', html: `
      <div class="kicker a" data-a="up">It’s happened before</div>
      <div class="dyk-big a" data-a="pop" data-t="1.8"><span class="y">1979</span></div>
      <div class="gap-s"></div>
      <div class="dyk-row sm a" data-a="left" data-t="4"><div class="dyk-n"><span class="a" data-a="count" data-to="19" data-t="4.1"></span></div><div class="body">states<br><b>⅔ of 19 = 12⅔</b></div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="9"><div class="small">The winner</div><div class="h3">25% in 12 states, <span class="red">less in a 13th</span></div></div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="15.5"><span class="stamp amber">Court: enough</span></div>
      <div class="small a" data-a="up" data-t="15.9" style="margin-top:84px">Supreme Court, Awolowo v Shagari, 26 Sep 1979</div>` },
    { dur: 12, cap: true, cls: 'capd', html: `
      <div class="kicker a red" data-a="up">Nobody passes both?</div>
      <div class="card a" data-a="left" data-t="2.6"><div class="small">Runoff · within 7 days</div><div class="h3">Top vote-getter <span class="gold">vs</span> whoever led in the most states</div></div>
      <div class="body a" data-a="up" data-t="9.2" style="margin:22px 0 0 10px">Same two rules ↓</div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="10.5"><div class="small">Still no winner? · within 7 days</div><div class="h3">One more vote</div></div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="14.8"><span class="stamp green">Most votes wins</span></div>` },
    { dur: 12, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 5, .8, LAG)}
      <div class="kicker a" data-a="up">Since 1999</div>
      <div class="dyk-big a" data-a="pop" data-t=".3"><span class="y">0</span></div>
      <div class="h2 a" data-a="up" data-t=".9">presidential runoffs</div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="5.7"><div class="small">This time</div><div class="h3"><span class="gold">18</span> candidates on the ballot</div></div>
      <div class="gap-s"></div>
      <div class="body a" data-a="up" data-t="8">Governors, 6 Feb: <b class="hl">25% in ⅔ of the state’s local governments</b></div>` },
    { dur: 8, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 9, 1, LAG)}
      <div class="kicker a" data-a="up">16 January 2027</div>
      <div class="h1 a" data-a="up" data-t=".2">Every state counts.<br><span class="mark">So does your vote.</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="3.7"><div class="small">Collect your PVC by 31 Dec</div><div class="h3">Your INEC local government office</div></div>
      <div class="gap-s"></div>
      <div class="a" data-a="stamp" data-t="9.3"><span class="stamp green">Vote · 16 January</span></div>` },
    sources([
      '<b>1999 Constitution</b> (as amended), s.134 (President) and s.179 (Governor)',
      '<b>Presidential Election Petition Court</b>, 6 Sep 2023, and <b>Supreme Court</b>, 26 Oct 2023: the FCT has no special status (via <b>Daily Trust</b>, <b>Legit.ng</b>)',
      '<b>Supreme Court</b>, Awolowo v Shagari (SC.62/1979), 26 Sep 1979, via <b>NigeriaLII</b>',
      '<b>Legit.ng</b>, 10 Dec 2026 (citing BBC): no presidential runoff since 1999; 18 candidates (INEC)',
      'Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['how-to-win'] = [
  ['urgent',  "Getting the most votes is not enough to become Nigeria's president. Here's what it actually takes on January sixteenth."],
  ['serious', 'Rule one. Get the most votes, nationwide. Not more than half of all votes. Just more than each of the other seventeen candidates.'],
  ['serious', 'Rule two. The spread rule. You also need at least a quarter of the votes in two-thirds of the thirty-six states and Abuja. In twenty twenty-three, the Supreme Court ruled that Abuja counts like any state, not as an extra must-win. So that is two-thirds of thirty-seven. Twenty-four and two-thirds. Yes, a fraction of a state.'],
  ['fired',   "It's happened before. In nineteen seventy-nine, Nigeria had nineteen states, and two-thirds of nineteen is twelve and two-thirds. The winner had a quarter of the votes in twelve states, but not in a thirteenth. It went to the Supreme Court, and the court ruled that was enough."],
  ['serious', 'If nobody passes both rules, there is a runoff within seven days. The top vote-getter faces whoever led in the most states among the rest. Same two rules. Still no winner? One more vote within seven days, and this time, the most votes wins.'],
  ['calm',    'Nigeria has never had a presidential runoff since nineteen ninety-nine. This time, eighteen candidates are on the ballot. And governors, on February sixth? Same idea, with a quarter of the votes in two-thirds of the state’s local governments.'],
  ['urgent',  'So every state counts, and so does your vote. Collect your PVC at your INEC local government office by December thirty-first, then vote on January sixteenth. Send this to someone who thinks the most votes is enough.'],
  ['calm',    'The sources are on screen.'],
];
/* ---------------- How your vote is counted: BVAS and IReV (17 Dec, 19:00 WAT). No candidates: INEC process, mock-test findings, open questions with INEC's replies. ---------------- */
window.VIDEOS.push({
  id: 'how-votes-counted',
  voice: 'eleven',
  title: 'How your vote is counted',
  caption: "How your vote is counted, from your polling unit to IReV. 🇳🇬 1️⃣ The BVAS checks your PVC and your fingerprint or face, then you vote on paper. 2️⃣ Ballots are counted in the open and the totals go on Form EC8A, signed by party agents. 3️⃣ New this time: officials type the figures into the BVAS, and INEC says the upload is blocked if they don't match accreditation. 4️⃣ A photo of the sheet goes on IReV for anyone to check. At November's mock test, INEC says Sokoto sent 97.5% of results online; Yiaga Africa saw some BVAS breakdowns and failed uploads. Collect your PVC by 31 Dec, vote on 16 January, stay until your unit's result is posted, then check it on IReV. Sources: INEC via Premium Times, Daily Post, Daily Trust and Punch; Yiaga Africa via Premium Times. Full facts on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #INEC #IReV #BVAS",
  scenes: [
    { dur: 5, cap: true, cls: 'capd', html: `
      ${footage('abuja', 438, 6, .7, ABJ)}
      <div class="dyk-tag a" data-a="pop">How it works</div>
      <div class="gap"></div>
      <div class="h1 a" data-a="up" data-t=".3">Your vote,<br><span class="mark">counted</span></div>
      <div class="gap-s"></div>
      <div class="body a" data-a="up" data-t="2.1">Your polling unit’s result goes <b class="hl">online</b> for anyone to check</div>
      <div class="gap"></div>
      <div class="hvc-flow a" data-a="up" data-t="7.6"><span>BVAS</span><i>→</i><span>EC8A</span><i>→</i><span>IReV</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n196.jpg')}
      <div class="dyk-shade"></div>
      <div class="step a" data-a="left"><b>1</b><span>Accreditation</span></div>
      <div class="gap-s"></div>
      <div class="h2 a" data-a="up" data-t="3">The <span class="mark">BVAS</span> checks</div>
      <div class="gap-s"></div>
      <div class="check a" data-a="left" data-t="4.9"><div class="n tick">✓</div><div class="t">Your PVC</div></div>
      <div class="check a" data-a="left" data-t="6.5"><div class="n tick">✓</div><div class="t">Your fingerprint or face</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="8.4"><div class="small">Then</div><div class="h3">You vote <span class="gold">on paper</span></div></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n345.jpg')}
      <div class="dyk-shade"></div>
      <div class="step a" data-a="left"><b>2</b><span>The count</span></div>
      <div class="gap-s"></div>
      <div class="h2 a" data-a="up" data-t="3.5">Counted <span class="mark">in the open</span></div>
      <div class="sub a" data-a="up" data-t="5.1">Right there, at your polling unit</div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="7.3"><div class="small">Paper result sheet</div><div class="h3">Form <span class="gold">EC8A</span></div></div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="10.7"><span class="stamp green">Party agents sign</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="step gold a" data-a="left"><b>3</b><span>New: the e-check</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="2.9"><div class="small">Typed into the BVAS</div><div class="h3">The result sheet’s figures</div></div>
      <div class="hvc-ne a" data-a="pop" data-t="7.9">≠</div>
      <div class="card a" data-a="left" data-t="8.5"><div class="small">From accreditation</div><div class="h3">Voters checked in</div></div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="10.9"><span class="stamp">Upload blocked</span></div>
      <div class="small a" data-a="up" data-t="11.4" style="margin-top:70px">INEC’s electronic result sheet (EEC8A)</div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n277.jpg', 'top')}
      <div class="dyk-shade hvc-dark"></div>
      <div class="step a" data-a="left"><b>4</b><span>Online</span></div>
      <div class="gap-s"></div>
      <div class="h2 a" data-a="up" data-t="1.5">A photo of the signed sheet goes on <span class="mark">IReV</span></div>
      <div class="sub a" data-a="up" data-t="5.2">INEC Result Viewing portal</div>
      <div class="gap"></div>
      <div class="dyk-num hvc a" data-a="count" data-to="177299" data-t="7.6"></div>
      <div class="h3 a" data-a="up" data-t="8.6">polling units. <span class="hl">Anyone can check any of them.</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n200.jpg')}
      <div class="dyk-shade hvc-dark"></div>
      <div class="kicker a" data-a="up">Did it work? · Mock test, November</div>
      <div class="dyk-vs">
        <div class="dyk-row sm a" data-a="left" data-t="4.4"><div class="dyk-n"><span class="a" data-a="count" data-to="97.5" data-dec="1" data-t="5.2" data-suf="%"></span></div><div class="body">of Sokoto’s results<br><b>sent online</b> · INEC</div></div>
        <div class="dyk-row sm a" data-a="left" data-t="12.4"><div class="dyk-n"><span class="a" data-a="count" data-to="68" data-t="13.5" data-suf="%"></span></div><div class="body">of units: voters checked<br><b>in under 2 min</b> · Yiaga</div></div>
      </div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="16.4"><div class="small">But</div><div class="h3">Breakdowns of <span class="red">up to an hour</span>, some <span class="red">failed uploads</span></div></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="kicker a red" data-a="up">Questions remain</div>
      <div class="dyk-row sm a" data-a="left" data-t="4.9"><div class="dyk-n red"><span class="a" data-a="count" data-to="453" data-t="5.4"></span></div><div class="body">fewer polling units on IReV<br>than <b>INEC’s count</b><br>Yiaga · November</div></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="10.4"><div class="small">Opposition claim</div><div class="h3">Mock result images had <span class="red">no time or location data</span></div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="15.4"><div class="small">INEC’s reply</div><div class="h3">That data will be kept in January. False uploads are <span class="hl">“practically impossible”</span></div></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 7, .8, LAG)}
      <div class="kicker a" data-a="up">Your move</div>
      <div class="check a" data-a="left" data-t="1.3"><div class="n">1</div><div class="t">Collect your PVC<span>By 31 December · your INEC local government office</span></div></div>
      <div class="check a" data-a="left" data-t="6"><div class="n">2</div><div class="t">Vote on 16 January<span>Then stay until your unit’s result is posted</span></div></div>
      <div class="check a" data-a="left" data-t="10.1"><div class="n">3</div><div class="t">Check it on IReV<span>Same numbers? That’s your vote, counted.</span></div></div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="12.4"><span class="stamp green">Your vote counts</span></div>` },
    sources([
      '<b>INEC</b> voter education director Victoria Eta-Messi via <b>Premium Times</b>, 27 Nov 2026: electronic EC8A on the BVAS; upload blocked if figures don’t tally',
      '<b>INEC</b> chairman Joash Amupitan via <b>Daily Trust</b>, 2 Dec, and <b>Daily Post</b>, 6 Dec 2026: false uploads “practically impossible”',
      '<b>INEC</b> Sokoto REC Umar Yusuf Garba via <b>Punch</b>, 4 Dec 2026: 97.5% of mock results sent electronically',
      '<b>Yiaga Africa</b> via <b>Premium Times</b>, 28–29 Nov 2026: mock-test findings; IReV lists 176,846 polling units vs INEC’s 177,299',
      '<b>ADC</b> via <b>Punch</b>, 29 Nov 2026 (metadata claim); <b>INEC</b> ICT director Lawrence Bayode via <b>Daily Post</b>, 1 Dec 2026',
      'Photos as published with reports in Vanguard, Punch, Daily Trust and Premium Times. Footage: Aduragbemi Akinboye; Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['how-votes-counted'] = [
  ['urgent',  "On January sixteenth, your polling unit's result goes online for anyone to check. Here's how your vote gets counted, step by step."],
  ['serious', 'Step one. At your polling unit, a BVAS machine checks your voter card, then your fingerprint or face. Then you vote on paper.'],
  ['serious', 'Step two. When voting ends, the ballots are counted in the open, right there. The totals go on a paper result sheet, Form EC8A, and party agents sign it.'],
  ['fired',   "Step three. New this time: officials type those figures into the BVAS. INEC says if they don't match the number of accredited voters, the upload is blocked."],
  ['serious', "Step four. A photo of the signed sheet goes up on IReV, INEC's results website. Anyone, anywhere, can check any polling unit's result."],
  ['serious', "Did it work? At November's mock test, INEC says Sokoto sent ninety-seven point five percent of its results online. Yiaga Africa's observers saw BVAS check voters in under two minutes in about two-thirds of the units they watched. But some machines broke down for up to an hour, and some uploads failed."],
  ['serious', "Questions remain. In November, Yiaga found IReV listed four hundred and fifty-three fewer polling units than INEC's official count. Opposition figures said mock result images had no time or location data. INEC says it will keep that data in January, and that uploading false results is practically impossible."],
  ['urgent',  "Your move. Collect your PVC by December thirty-first. On January sixteenth, vote, stay until your unit's result is counted and posted, then check it on IReV. Send this to someone who thinks their vote doesn't count."],
  ['calm',    'The sources are on screen.'],
];
/* ---------------- Naija Decides Rank, all 18 (18 Dec, 19:00 WAT). Data: rank snapshot of 18 Dec 01:00 UTC (774 Elections poll added) vs 11 Dec 10:47 UTC. Not a poll, not a forecast. ---------------- */
(function () {
  // [rank, photo, first names, surname, party, colour, points, places moved since 11 Dec]
  const RK = [
    [1, 'obi', 'Peter', 'Obi', 'NDC', '#3dff9a', 447.4, 0],
    [2, 'tinubu', 'Bola', 'Tinubu', 'APC', '#4aa3ff', 402.8, 1],
    [3, 'atiku', 'Atiku', 'Abubakar', 'ADC', '#ff9d3a', 375.4, -1],
    [4, 'makinde', 'Seyi', 'Makinde', 'APM', '#9fd3ff', 38.5, 0],
    [5, 'onor', 'Sandy Ojang', 'Onor', 'PDP', '#e8443a', 8.7, 3],
    [6, 'adebayo', 'Adewole', 'Adebayo', 'SDP', '#ff7ac8', 4.9, 1],
    [7, 'sowore', 'Omoyele', 'Sowore', 'AAC', '#ff3b3b', 4.4, -1],
    [8, 'duke', 'Donald', 'Duke', 'PRP', '#ff5050', 4.2, -3],
    [9, 'omo-aje', 'Rufai', 'Omo-Aje', 'AA', '#c6a7ff', 1.8, 3],
    [10, 'abbas', 'Aliyu', 'Abbas-Bin', 'ADP', '#ffd27a', 1.4, 1],
    [11, 'agada', 'Peter', 'Agada', 'YPP', '#ffcf3d', 0.6, 4],
    [12, 'nwanyanwu', 'Daniel', 'Nwanyanwu', 'ZLP', '#b0b0ff', 0.6, -3],
    [13, 'okereke', 'Sunday', 'Okereke', 'LP', '#d9e021', 0.4, 1],
    [14, 'okwori', 'Ada', 'Okwori', 'NDP', '#ffa4a4', 0.4, -1],
    [15, 'nkem', 'Nkem', 'Okereke', 'NRM', '#7ab6ff', 0.4, -5],
    [16, 'kyusuf', 'Kabiru', 'Yusuf', 'APP', '#7affd7', 0.2, 0],
    [17, 'adenuga', 'Sunday', 'Adenuga', 'BP', '#d4b483', 0.2, 0],
    [18, 'adebisi', 'Moses', 'Adebisi', 'DLA', '#a0ffa0', 0.1, 0],
  ];
  const by = k => RK.find(r => r[1] === k);
  const ph = k => `<i class="ph" style="background-image:url('site/photos/${k}.jpg');--c:${by(k)[5]}"></i>`;
  const mv = m => m > 0 ? `<b class="mv up">↑${m}</b>` : m < 0 ? `<b class="mv dn">↓${-m}</b>` : `<b class="mv eq">–</b>`;
  const who = r => `<div class="who"><div class="fn"><span class="party">${r[4]}</span>${r[2]}</div><div class="nm">${r[3]}</div></div>`;
  const row = (no, t) => { const r = RK[no - 1]; return `
    <div class="rk a" data-a="left" data-t="${t}" style="--c:${r[5]}"><b class="no">${r[0]}</b>${ph(r[1])}${who(r)}<div class="pts">${r[6].toFixed(1)}<small>points</small></div>${mv(r[7])}</div>`; };
  const big = (no, t, tc) => { const r = RK[no - 1]; return `
    <div class="rk big a" data-a="left" data-t="${t}" style="--c:${r[5]}"><b class="no">${r[0]}</b>${ph(r[1])}${who(r)}<div class="pts a" data-a="fade" data-t="${tc}"><span class="a" data-a="count" data-to="${r[6]}" data-dec="1" data-t="${tc}"></span><small>of 550</small></div></div>
    <div class="rk-bar a" data-a="fade" data-t="${t}"><i class="a" data-a="bar" data-w="${(r[6] / 550 * 100).toFixed(1)}" data-t="${tc}" style="background:${r[5]}"></i></div>`; };
  const vs = (t, src, sub, win) => `
    <div class="rk-vs a" data-a="left" data-t="${t}"><div class="src">${src}<small>${sub}</small></div><div class="win">${win}</div></div>`;
  const w1 = k => `${ph(k)}<span>${by(k)[3]}</span>`;
  const mover = (t, k, txt, cls) => `
    <div class="rk-mv a" data-a="left" data-t="${t}">${ph(k)}<div class="who"><div class="fn"><span class="party" style="--c:${by(k)[5]}">${by(k)[4]}</span>${by(k)[2]}</div><div class="nm">${by(k)[3]}</div></div><b class="${cls}">${txt}</b></div>`;

  window.VIDEOS.push({
    id: 'rank-2026-12-18',
    voice: 'eleven',
    title: 'The Naija Decides Rank: all 18, in order',
    caption: "Who's leading the Naija Decides Rank? 🇳🇬 All 18 presidential candidates, in order, as of 18 Dec. 1️⃣ Peter Obi (NDC) 447.4 points of 550 2️⃣ Bola Tinubu (APC) 402.8 3️⃣ Atiku Abubakar (ADC) 375.4. Then Makinde (APM), Onor (PDP), Adebayo (SDP), Sowore (AAC), Duke (PRP), Omo-Aje (AA), Abbas-Bin (ADP), Agada (YPP), Nwanyanwu (ZLP), Sunday Okereke (LP), Okwori (NDP), Nkem Okereke (NRM), Yusuf (APP), Adenuga (BP), Adebisi (DLA). Tinubu moved up to 2nd after a new 774 Elections survey put him first. The rank is not a poll and not a forecast. It adds up 3 voter surveys at full weight, plus 2 online polls, 2 analyst projections and news coverage at half weight, and the sources disagree on who is first. The only count that matters is on 16 January: collect your PVC by 31 Dec. Who moves next? Tell us in the comments. Live rank, updated twice a day: link in bio. Sources: SBM Intelligence (Dec 2026), Harmattan Intelligence (30 Nov), 774 Elections (Nov fieldwork, published 17 Dec), Oxford-Metro poll (closed 7 Sep), \"Tinubu Must Go\" online poll (24–25 Sep, partisan), Politico.ng (15 Dec), Strata-AF (17 Dec), Google News 11–17 Dec. #Nigeria2027 #NigeriaDecides2027 #Election #PVC #INEC",
    scenes: [
      { dur: 5, cap: true, cls: 'capd', html: `
        ${footage('abuja', 438, 12, .7, ABJ)}
        <div class="kicker a" data-a="up">Less than a month to 16 January</div>
        <div class="h1 a" data-a="up" data-t="1.9">Who’s<br><span class="mark">leading?</span></div>
        <div class="sub a" data-a="up" data-t="2.9">The Naija Decides Rank · as of 18 Dec</div>
        <div class="faces18 a" data-a="pop" data-t="4.4" style="margin:30px 0 56px;justify-content:start">${FACES18}</div>
        <div class="a" data-a="stamp" data-t="5.6"><span class="stamp amber" style="font-size:72px">All 18, in order</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">How the rank works</div>
        <div class="rk-stamps"><div class="a" data-a="stamp" data-t="2.4"><span class="stamp" style="font-size:56px">Not a poll</span></div><div class="a" data-a="stamp" data-t="3.9"><span class="stamp" style="font-size:56px">Not a forecast</span></div></div>
        <div class="gap-s"></div>
        <div class="h3 a" data-a="up" data-t="5.7"><span class="gold">8 sources</span>, added up</div>
        <div class="rk-src a" data-a="left" data-t="6.9"><b>×1</b><span>3 voter surveys<small>SBM Intelligence · Harmattan · 774 Elections</small></span></div>
        <div class="rk-src half a" data-a="left" data-t="9.2"><b>×½</b><span>2 online polls<small>Oxford-Metro · “Tinubu Must Go” (partisan)</small></span></div>
        <div class="rk-src half a" data-a="left" data-t="10.7"><b>×½</b><span>2 analyst projections<small>Politico.ng map · Strata-AF model</small></span></div>
        <div class="rk-src half a" data-a="left" data-t="12.4"><b>×½</b><span>News coverage<small>Attention, not support</small></span></div>
        <div class="small a" data-a="up" data-t="13.4" style="margin-top:20px">The leader in each source gets 100 points, or 50 at half weight. Most possible: <b>550</b>.</div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">The top three · points out of 550</div>
        ${big(1, 1.1, 3.1)}
        ${big(2, 7.1, 10.4)}
        ${big(3, 12.2, 15.2)}
        <div class="small a" data-a="up" data-t="16.2" style="margin-top:18px">As of 18 Dec 2026 · <span class="hl">not a forecast</span></div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">Who’s first? Depends on the source</div>
        ${vs(2.1, '2 voter surveys', 'SBM · Harmattan', w1('obi'))}
        ${vs(4.4, '774 Elections survey', 'New · 12,799 people · Nov', w1('tinubu'))}
        ${vs(10.2, 'Strata-AF model', 'Analyst projection', w1('tinubu'))}
        ${vs(12.0, 'News coverage', 'Attention, not support', w1('tinubu'))}
        ${vs(13.1, 'Oxford-Metro poll', 'Online, open to all', w1('tinubu'))}
        ${vs(16.2, '“Tinubu Must Go” poll', 'Online, partisan', w1('atiku'))}
        ${vs(18.9, 'Politico.ng map', 'States projected (of 37)', `<span class="tie">${ph('obi')}${ph('atiku')}${ph('tinubu')}</span><span>12 · 12 · 12</span>`)}` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">4th to 8th</div>
        <div class="rk-list">${row(4, 2.5)}${row(5, 5.5)}${row(6, 8.2)}${row(7, 10.8)}${row(8, 13.6)}</div>
        <div class="small a" data-a="up" data-t="3.9" style="margin-top:18px"><b class="up-c">↑</b><b class="dn-c">↓</b> places since 11 Dec</div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">9th to 13th</div>
        <div class="rk-list">${row(9, 1.7)}${row(10, 4.2)}${row(11, 6.9)}${row(12, 9.2)}${row(13, 12.0)}</div>
        <div class="small a" data-a="up" data-t="2.6" style="margin-top:18px"><b class="up-c">↑</b><b class="dn-c">↓</b> places since 11 Dec</div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">14th to 18th · all under ½ point</div>
        <div class="rk-list">${row(14, 3.6)}${row(15, 5.7)}${row(16, 8.0)}${row(17, 10.3)}${row(18, 12.7)}</div>
        <div class="small a" data-a="up" data-t="4.4" style="margin-top:18px"><b class="up-c">↑</b><b class="dn-c">↓</b> places since 11 Dec</div>` },
      { dur: 5, cap: true, cls: 'capd', html: `
        <div class="kicker a" data-a="up">The movers since 11 Dec</div>
        <div class="rk-h up-c a" data-a="up" data-t="2.4">Up</div>
        ${mover(2.5, 'tinubu', '<i class="ar">↑</i>to 2nd', 'up-c')}
        ${mover(4.4, 'agada', '<i class="ar">↑</i>4 places', 'up-c')}
        ${mover(6.9, 'onor', '<i class="ar">↑</i>3 places', 'up-c')}
        ${mover(7.8, 'omo-aje', '<i class="ar">↑</i>3 places', 'up-c')}
        <div class="rk-h dn-c a" data-a="up" data-t="10.1">Down</div>
        ${mover(11.2, 'atiku', '<i class="ar">↓</i>to 3rd', 'dn-c')}
        ${mover(12.9, 'nkem', '<i class="ar">↓</i>5 places', 'dn-c')}
        ${mover(15.6, 'duke', '<i class="ar">↓</i>3 places', 'dn-c')}
        ${mover(16.4, 'nwanyanwu', '<i class="ar">↓</i>3 places', 'dn-c')}` },
      { dur: 5, cap: true, cls: 'capd', html: `
        ${footage('lagos', 624, 3, .8, LAG)}
        <div class="kicker a" data-a="up">Your move</div>
        <div class="h2 a" data-a="up" data-t=".9">The only count that matters: <span class="mark">16 Jan</span></div>
        <div class="gap"></div>
        <div class="check a" data-a="left" data-t="5"><div class="n">1</div><div class="t">Collect your PVC<span>By 31 December · your INEC local government office</span></div></div>
        <div class="check a" data-a="left" data-t="8"><div class="n">2</div><div class="t">Who moves next?<span>Tell us in the comments</span></div></div>
        <div class="gap-s"></div>
        <div class="card a" data-a="left" data-t="9.3"><div class="small">The live rank, updated twice a day</div><div class="h3">Link in <span class="gold">bio</span></div></div>` },
      sources([
        '<b>Naija Decides Rank</b> snapshots of 11 Dec (10:47 UTC) and 18 Dec 2026 (01:00 UTC): total of weighted points, most possible 550',
        '<b>Surveys (×1):</b> SBM Intelligence Voter Sentiment Tracker, Wave 3 (Dec 2026); Harmattan Intelligence, Wave 2 (30 Nov 2026); 774 Elections national poll (12,799 adults, Nov 2026 fieldwork, published 17 Dec 2026; stated vote intention)',
        '<b>Online polls (×½):</b> Oxford-Metro National Trust Poll (closed 7 Sep 2026); “Tinubu Must Go” online poll (24–25 Sep 2026, partisan)',
        '<b>Projections (×½):</b> Politico.ng December map (15 Dec 2026); Strata-AF model (run of 17 Dec 2026)',
        '<b>News coverage (×½):</b> stories per candidate on Google News Nigeria, 11–17 Dec 2026. Attention, not support',
        'Candidate photos as published by the candidates and their parties. Footage: Abuja Drone Boys; Aduragbemi Akinboye (Pexels)',
      ]),
    ],
  });
  window.NARRATION['rank-2026-12-18'] = [
    ['urgent',  "Less than a month to the vote. Who's leading the Naija Decides Rank? All eighteen presidential candidates, in order."],
    ['serious', "First, what it is. It's not a poll, and it's not a forecast. It adds up eight sources. Three voter surveys count in full. Two online polls, two analyst projections and a count of news coverage count half."],
    ['serious', "At the top, Peter Obi of the NDC, on four hundred and forty-seven points out of five hundred and fifty. Second, President Bola Tinubu of the APC, on just over four hundred. Third, Atiku Abubakar of the ADC, on three hundred and seventy-five."],
    ['serious', "But the sources don't agree. Two surveys put Obi first. A new survey from Seven-Seven-Four Elections puts Tinubu first, and that moved him up to second. The Strata-AF model, the news count and one online poll also put Tinubu first. The other online poll puts Atiku first. And Politico dot N G's map gives each of the top three twelve states."],
    ['serious', "Fourth, and well clear of the rest, Seyi Makinde of the APM. Then Sandy Ojang Onor of the PDP, Adewole Adebayo of the SDP, Omoyele Sowore of the AAC, and Donald Duke of the PRP."],
    ['serious', "Ninth to thirteenth: Rufai Omo-Aje of the AA, Aliyu Abbas-Bin of the ADP, Peter Agada of the YPP, Daniel Nwanyanwu of the ZLP, and Sunday Okereke of Labour."],
    ['serious', "And the last five, all under half a point: Ada Okwori of the NDP, Nkem Okereke of the NRM, Kabiru Yusuf of the APP, Sunday Adenuga of the BP, and Moses Adebisi of the DLA."],
    ['fired',   "The movers since December eleventh. Tinubu moved up to second. Peter Agada climbed four places, and Sandy Onor and Rufai Omo-Aje three each. Going down: Atiku slipped to third, Nkem Okereke fell five places, and Donald Duke and Daniel Nwanyanwu three each."],
    ['urgent',  "Remember: the only count that really matters is on January sixteenth. Collect your PVC by December thirty-first. Who moves next? Tell us in the comments."],
    ['calm',    'The sources are on screen.'],
  ];
})();
/* ---------------- Spot the fake: four fakes already shared this campaign, and how to check (20 Dec, 19:00 WAT). No candidates named: fact-checks by Dubawa, INEC, Punch, Daily Trust; INEC AI unit; police warning. ---------------- */
window.VIDEOS.push({
  id: 'spot-the-fake',
  voice: 'eleven',
  title: 'Spot the fake: election misinformation',
  caption: "That shocking clip in the family group chat might be fake. 🇳🇬 Four fakes already shared this election: 1️⃣ A \"final list\" of presidential candidates shared on X left out seven. There are 18 (Dubawa: misleading). 2️⃣ A website posted \"mock election results\". INEC says it isn't linked to the site, and its own test used made-up party names, so no real candidate won anything. 3️⃣ An unsigned \"leaked letter\" from a party chairman asking INEC to declare a winner. The party says it's fake. 4️⃣ A governor's January video reshared with a false reason (Daily Trust fact-check). INEC has set up an AI unit for deepfakes and cloned voices, and says it removed more than 200,000 AI-generated photos from the voter register. Before you forward: who posted it first, when is it from, does INEC, the party or a real outlet confirm it, has a fact-checker checked it? Not sure? Don't send it. Only results declared by INEC returning officers are official. Sources: Dubawa (22 Nov); INEC via Punch (29 Nov); Punch (23 Nov); Daily Trust (4 Dec); INEC via Premium Times (25 Nov) and Tribune (18 Dec); IGP via Punch (4 Dec). Full facts on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #FactCheck #INEC #Deepfakes",
  scenes: [
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="dyk-tag a" data-a="pop">Spot the fake</div>
      <div class="gap-s"></div>
      <div class="h2 a" data-a="up" data-t=".05">Before you <span class="mark">forward</span> this…</div>
      <div class="gap-s"></div>
      <div class="stf-chat a" data-a="pop" data-t=".15">
        <div class="stf-fwd">↪ Forwarded many times</div>
        <div class="stf-vid"><b>▶</b><span class="stf-ex">Example</span></div>
        <div class="stf-msg">🚨 SHOCKING!! Watch before they delete it 😱</div>
        <div class="stf-meta">21:47 ✓✓</div>
      </div>
      <div class="stf-stamp a" data-a="stamp" data-t="3.36" style="width:fit-content"><span class="stamp amber">Fake?</span></div>
      <div class="gap-s"></div>
      <div class="h2 a" data-a="up" data-t="4.76"><span class="mark">4 fakes</span> already shared this election</div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="step a" data-a="left"><b>1</b><span>The “final list”</span></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="1.76"><div class="small">Shared on X as</div><div class="h3">“INEC’s final list of presidential candidates”</div></div>
      <div class="gap-s"></div>
      <div class="a" data-a="stamp" data-t="7.2" style="width:fit-content"><span class="stamp">7 missing</span></div>
      <div class="faces18 a" data-a="pop" data-t="8.64" style="margin:28px 0 10px;justify-content:start">${FACES18}</div>
      <div class="body a" data-a="up" data-t="8.64">There are <b class="hl">18</b>. Full list on INEC’s website</div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n219.jpg', 'top')}
      <div class="dyk-shade hvc-dark"></div>
      <div class="step a" data-a="left"><b>2</b><span>The “mock results”</span></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="1.92"><div class="small">A website posted</div><div class="h3">“Mock election results”: who was <span class="red">ahead</span></div></div>
      <div class="card a" data-a="left" data-t="5.68"><div class="small">INEC</div><div class="h3">Not linked to us. The figures are false.</div></div>
      <div class="card a" data-a="left" data-t="9.28"><div class="small">INEC’s own test used</div><div class="h3"><span class="gold">Made-up</span> party names</div></div>
      <div class="gap-s"></div>
      <div class="a" data-a="stamp" data-t="11.68" style="width:fit-content"><span class="stamp">No real winner</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="step a" data-a="left"><b>3</b><span>The “leaked letter”</span></div>
      <div class="gap"></div>
      <div class="stf-letter a" data-a="up" data-t="1.52">
        <div class="lh">From: a party chairman<br>To: INEC</div>
        <i></i><i style="width:88%"></i><i></i><i style="width:64%"></i>
        <div class="lh">Re: declare a winner</div>
        <div class="sig">Signed <u></u></div>
        <div class="nosig a" data-a="pop" data-t="1.76">No signature</div>
      </div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="9.2" style="width:fit-content"><span class="stamp">Fake</span></div>
      <div style="padding-top:16px"><div class="small a" data-a="up" data-t="9.4">Says the party itself</div></div>
      <div class="gap-s"></div>
      <div class="h3 a" data-a="up" data-t="10.16">Unsigned “leaked letters” are an <span class="hl">old trick</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n325.jpg', 'top')}
      <div class="dyk-shade hvc-dark"></div>
      <div class="step a" data-a="left"><b>4</b><span>Old video, new story</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="4.32"><div class="small">A governor’s video, filmed</div><div class="h3"><span class="gold">31 January 2026</span></div></div>
      <div class="card a" data-a="left" data-t="6.36"><div class="small">Shared again with</div><div class="h3">A <span class="red">false reason</span> attached</div></div>
      <div class="gap-s"></div>
      <div class="a" data-a="stamp" data-t="9.84" style="width:fit-content"><span class="stamp amber">Check the date</span></div>
      <div style="padding-top:40px"><div class="small a" data-a="up" data-t="10">Daily Trust fact-check · 4 Dec 2026</div></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n130.jpg')}
      <div class="dyk-shade hvc-dark"></div>
      <div class="kicker a red" data-a="up">Harder to spot</div>
      <div class="card a" data-a="left" data-t="2.72"><div class="small">INEC’s new AI unit fights</div><div class="h3">Deepfakes · <span class="gold">cloned voices</span> · fake videos</div></div>
      <div class="gap"></div>
      <div class="a" data-a="up" data-t="9.44"><div class="dyk-num hvc a" data-a="count" data-to="200000" data-suf="+" data-t="9.44"></div></div>
      <div class="h3 a" data-a="up" data-t="10.88"><span class="hl">AI-generated photos</span> removed from the voter register</div>
      <div class="small a" data-a="up" data-t="12.4" style="margin-top:12px">INEC ICT director, 18 Dec 2026</div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="kicker a" data-a="up">Before you forward, ask</div>
      <div class="check a" data-a="left" data-t="4.24"><div class="n">?</div><div class="t">Who posted it first?</div></div>
      <div class="check a" data-a="left" data-t="5.92"><div class="n">?</div><div class="t">When is it from?<span>Old videos get recycled</span></div></div>
      <div class="check a" data-a="left" data-t="7.2"><div class="n">?</div><div class="t">Does INEC, the party or a real outlet confirm it?</div></div>
      <div class="check a" data-a="left" data-t="11.52"><div class="n">?</div><div class="t">Has a fact-checker checked it?</div></div>
      <div class="gap-s"></div>
      <div class="h3 a" data-a="up" data-t="13.48">Not sure?</div>
      <div class="a" data-a="stamp" data-t="14.64" style="margin-top:14px;width:fit-content"><span class="stamp">Don’t send it</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 7, .8, LAG)}
      <div class="kicker a" data-a="up">Election night</div>
      <div class="card a" data-a="left" data-t="1.36"><div class="small">Official results come only from</div><div class="h3">INEC’s <span class="gold">returning officers</span></div></div>
      <div class="gap-s"></div>
      <div class="check a" data-a="left" data-t="5.68"><div class="n tick">✓</div><div class="t">Check your polling unit on IReV</div></div>
      <div class="gap"></div>
      <div class="a" data-a="stamp" data-t="8.64" style="width:fit-content"><span class="stamp green">Send this</span></div>
      <div style="padding-top:40px"><div class="h3 a" data-a="up" data-t="9.52">to the <span class="hl">group chat</span> that needs it</div></div>` },
    sources([
      '<b>Dubawa</b>, 22 Nov 2026: “final list” of presidential candidates shared on X rated misleading; seven candidates missing',
      '<b>INEC</b> via <b>Punch</b>, 29 Nov 2026: website not linked to INEC; mock exercise used dummy party names',
      '<b>Punch</b>, 23 Nov 2026: party disowns unsigned letter to INEC; also flagged by <b>Daily Trust</b> and <b>TheCable</b>',
      '<b>Daily Trust</b> fact-check, 4 Dec 2026: governor’s video dates from 31 Jan 2026',
      '<b>INEC</b> via <b>Premium Times</b>, 25 Nov 2026 (AI unit), and <b>Tribune</b>, 18 Dec 2026 (200,000+ AI photos removed)',
      '<b>IGP</b> via <b>Punch</b>, 4 Dec 2026: fake reports, old videos and doctored photos. Photos as published with these reports. Footage: Aduragbemi Akinboye (Pexels)',
    ]),
  ],
});
window.NARRATION['spot-the-fake'] = [
  ['urgent',  "That shocking clip in your family WhatsApp group? It might be fake. Here are four fakes already shared this election, and how to catch the next one."],
  ['serious', "Fake number one. A list shared on X as INEC's final list of presidential candidates. It left out seven. There are eighteen, and the full list is on INEC's website."],
  ['fired',   "Fake number two. A website posted mock election results showing who was ahead. INEC says the site has nothing to do with it, and its own test used made-up party names. No real candidate won anything."],
  ['serious', "Fake number three. An unsigned letter, supposedly from a party chairman, asking INEC to declare a winner. The party called it fake. Unsigned leaked letters are an old trick."],
  ['serious', "Fake number four. An old video with a new story. A governor's video from January was shared again with a false reason attached. Daily Trust checked the date."],
  ['urgent',  "And fakes are getting harder to spot. INEC has set up an AI unit to fight deepfakes and cloned voices, and says it has removed more than two hundred thousand AI-generated photos from the voter register."],
  ['serious', "So before you forward anything, ask four questions. Who posted it first? When is it from? Does INEC, the party or a real news outlet confirm it? Has a fact-checker checked it? If you're not sure, don't send it."],
  ['fired',   "On election night, only results declared by INEC's returning officers are official. Check your polling unit on IReV. Now send this to the group chat that needs it."],
  ['calm',    'The sources are on screen.'],
];
/* Four presidents, by the numbers: Yar'Adua to Tinubu on the same five measures.
   Data: IMF World Economic Outlook (Oct 2026, via the IMF DataMapper), CBN official rates, published pump prices.
   The handover year counts for the incoming president. */
(() => {
const FPP = {
  y: ['assets/presidents/yaradua.jpg', 'Yar’Adua', '2007–10', 'center 30%'],
  j: ['assets/presidents/jonathan.jpg', 'Jonathan', '2010–15', 'center 30%'],
  b: ['assets/presidents/buhari.jpg', 'Buhari', '2015–23', 'center 22%'],
  t: ['assets/presidents/tinubu.jpg', 'Tinubu', '2023–', 'center 18%'],
};
const face = k => `<i class="ph" style="background-image:url('${FPP[k][0]}');background-position:${FPP[k][3]}"></i>`;
const row = (k, t, val, w, note = '', cls = '') => `
      <div class="fp-row ${cls} a" data-a="left" data-t="${t}">${face(k)}<div class="who"><div class="nm">${FPP[k][1]}<small>${FPP[k][2]}</small></div><div class="bar"><i class="a" data-a="bar" data-w="${w}" data-t="${(t + .15).toFixed(2)}"></i></div></div><div class="val">${val}${note ? `<small>${note}</small>` : ''}</div></div>`;
const bg = (img, pos = 'center') => `${photoBg(img, pos)}<div class="dyk-shade fp-shade"></div>`;
const head = (n, title, unit) => `
      <div class="step a" data-a="left"><b>${n}</b><span>${title}</span></div>
      <div class="fp-unit a" data-a="up" data-t=".3">${unit}</div>`;
const credit = txt => `<div class="credit">${txt}</div>`;

window.VIDEOS.push({
  id: 'four-presidents',
  voice: 'eleven',
  title: 'Four presidents, by the numbers',
  caption: "In 2007, $1 cost ₦126. This month it's about ₦1,400. What happened? 🇳🇬 Four presidents, the same five numbers: 💵 Naira (official rate when each took office): Yar'Adua ₦126 · Jonathan ₦148 · Buhari ₦197 · Tinubu ₦461. It peaked at ₦1,688 in 2024 and was ₦1,396 on 18 Dec. ⛽ Petrol: ₦75 a litre in May 2007, cut to ₦65 by 2009 · ₦87 by 2015 · about ₦190 in 2023 · subsidy ended May 2023 · about ₦1,100 in Lagos now. 🛒 Inflation, yearly average: 9.8% · 10.6% · 14.2% · 27.0% (2023–25). The IMF expects 15.6% in 2026. 📈 Growth, yearly average: 7.6% · 6.4% · 0.6% (two recessions) · 3.8% (2023–25). 🏦 Government debt, % of the economy: 6.1% (2009) · 15.8% (2014) · 29.8% (2022) · 39.3% (2024), down to 36.1% in 2025. Context: oil prices crashed in 2014 and in 2020, when COVID hit. The government says ending the subsidy and unifying the naira were needed reforms; critics say ordinary Nigerians paid the price. Only one of these four is on the ballot on 16 January. Compare all 18 candidates on Naija Decides: link in bio. Sources: IMF World Economic Outlook (Oct 2026), CBN official rates, published pump prices. The year a president took over counts for the new president. #Nigeria2027 #NigeriaDecides2027 #Naira #Economy #Election2027",
  scenes: [
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/naira-dollars.jpg', 'center')}
      ${credit('Photo: Nairametrics')}
      <div class="fp-fx a" data-a="pop"><div class="lbl">2007</div><div class="num">$1 = ₦126</div></div>
      <div class="fp-fx now a" data-a="pop" data-t="4.96"><div class="lbl">Today</div><div class="num">$1 = ₦<span class="a" data-a="count" data-from="126" data-to="1400" data-t="5.3">1,400</span></div></div>
      <div class="a" data-a="stamp" data-t="7.92" style="width:fit-content;margin-top:26px"><span class="stamp amber" style="font-size:76px">What happened?</span></div>
      <div class="fp-faces a" data-a="pop" data-t="9.12">${['y', 'j', 'b', 't'].map(k => `<i style="background-image:url('${FPP[k][0]}');background-position:${FPP[k][3]}"></i>`).join('')}</div>
      <div class="h2 a" data-a="up" data-t="9.36">4 presidents, <span class="mark">by the numbers</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="kicker a" data-a="up">Since 2007 · 4 presidents</div>
      <div class="fp-grid">
        <div class="fp-pc a" data-a="pop" data-t="0.4"><div class="im" style="background-image:url('${FPP.y[0]}');background-position:center 25%"></div><div class="tx"><div class="nm">Umaru Yar’Adua</div><div class="mt">PDP · 2007–2010</div></div></div>
        <div class="fp-pc a" data-a="pop" data-t="0.8"><div class="im" style="background-image:url('${FPP.j[0]}');background-position:center 20%"></div><div class="tx"><div class="nm">Goodluck Jonathan</div><div class="mt">PDP · 2010–2015</div></div></div>
        <div class="fp-pc a" data-a="pop" data-t="1.2"><div class="im" style="background-image:url('${FPP.b[0]}');background-position:center 15%"></div><div class="tx"><div class="nm">Muhammadu Buhari</div><div class="mt">APC · 2015–2023</div></div></div>
        <div class="fp-pc a" data-a="pop" data-t="1.6"><div class="im" style="background-image:url('${FPP.t[0]}');background-position:center 12%"></div><div class="tx"><div class="nm">Bola Tinubu</div><div class="mt">APC · 2023–</div><span class="tag a" data-a="pop" data-t="9.48">Running again</span></div></div>
      </div>
      <div class="fp-chips a" data-a="up" data-t="10.48"><span>₦ Naira</span><span>⛽ Petrol</span><span>🛒 Prices</span><span>📈 Growth</span><span>🏦 Debt</span></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/cbn.jpg', 'center')}
      ${credit('Central Bank of Nigeria · Photo: Nairametrics')}
      ${head(1, 'The naira', '₦ for $1 · official rate, the month each took office')}
      ${row('y', 3.44, '₦126', 7.4, 'May 2007')}
      ${row('j', 6.88, '₦148', 8.7, 'May 2010')}
      ${row('b', 9.68, '₦197', 11.6, 'May 2015')}
      ${row('t', 13.84, '₦461', 27.2, 'May 2023')}
      ${row('t', 18.16, '₦1,688', 99.4, 'Peak · 2024', 'hot')}
      ${row('t', 21.84, '₦1,396', 82.2, 'Now · 18 Dec 2026', 'hot')}` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/pump.jpg', 'center')}
      ${credit('Photo: Nairametrics')}
      ${head(2, 'Petrol', '₦ per litre at the pump')}
      ${row('y', 2.16, '₦65', 5.9, 'Cut from ₦75 by 2009')}
      ${row('j', 9.36, '₦87', 7.9, 'By 2015 · briefly ₦141 in 2012')}
      ${row('b', 12.88, '~₦190', 17.3, 'When he left · 2023')}
      <div class="a" data-a="stamp" data-t="15.12" style="width:fit-content;margin:46px 0 16px"><span class="stamp" style="font-size:58px">Subsidy ended · day one</span></div>
      ${row('t', 19.12, '~₦1,100', 100, 'Lagos · Dec 2026', 'hot')}` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/market.jpg', 'center')}
      ${credit('Photo: Nairametrics')}
      ${head(3, 'Prices', 'Inflation · average per year · IMF')}
      ${row('y', 3.84, '9.8%', 32.7, '2007–09')}
      ${row('j', 6.24, '10.6%', 35.3, '2010–14')}
      ${row('b', 8.08, '14.2%', 47.3, '2015–22')}
      ${row('t', 12.4, '27.0%', 90, '2023–25', 'hot')}
      <div class="fp-note green a" data-a="up" data-t="14.88">IMF forecast for 2026: <b>15.6%</b></div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/lagos.jpg', 'center')}
      ${credit('Lagos · Photo: Nairametrics')}
      ${head(4, 'Growth', 'Economic growth · average per year · IMF')}
      ${row('y', 3.68, '7.6%', 95, '2007–09', 'good')}
      ${row('j', 6.08, '6.4%', 80, '2010–14', 'good')}
      ${row('b', 9, '0.6%', 7.5, '2015–22', 'good')}
      <div class="fp-note red a" data-a="up" data-t="10.16"><b>2 recessions</b> · 2016 and 2020</div>
      ${row('t', 13.44, '3.8%', 47.5, '2023–25', 'good')}` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/imf.jpg', 'center')}
      ${credit('IMF headquarters · Photo: Nairametrics')}
      ${head(5, 'Debt', 'Government debt as % of the economy · IMF')}
      ${row('y', 5.12, '6.1%', 15.3, '2009')}
      ${row('j', 7.12, '15.8%', 39.5, '2014')}
      ${row('b', 9.2, '29.8%', 74.5, '2022')}
      ${row('t', 12.32, '39.3%', 98.3, '2024', 'hot')}
      <div class="fp-note green a" data-a="up" data-t="14.8">Down to <b>36.1%</b> in 2025</div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      ${bg('assets/fourp/oil.jpg', 'center')}
      ${credit('Photo: Nairametrics')}
      <div class="kicker a" data-a="up">Context matters</div>
      <div class="card a" data-a="left" data-t="1.84"><div class="small">2014</div><div class="h3"><span class="red">Oil prices crash</span></div></div>
      <div class="card a" data-a="left" data-t="4.72" style="margin-top:14px"><div class="small">2020</div><div class="h3"><span class="red">Oil crash</span> + COVID</div></div>
      <div class="fp-side">
        <div class="card gov a" data-a="up" data-t="7.36"><div class="small">Government says</div><div class="h3">Ending the subsidy and unifying the naira were <span class="gold">needed reforms</span></div></div>
        <div class="card crit a" data-a="up" data-t="13.2"><div class="small">Critics say</div><div class="h3">Ordinary Nigerians <span class="gold">paid the price</span></div></div>
      </div>` },
    { dur: 5, cap: true, cls: 'capd', html: `
      <div class="h2 a" data-a="up">Only <span class="mark">1 of these 4</span> is on the ballot</div>
      <div class="fp-faces a" data-a="pop" data-t=".3">${['y', 'j', 'b', 't'].map(k => `<i style="background-image:url('${FPP[k][0]}');background-position:${FPP[k][3]}"></i>`).join('')}</div>
      <div class="a" data-a="stamp" data-t="2.32" style="width:fit-content;margin:14px 0 34px"><span class="stamp amber" style="font-size:64px">16 January</span></div>
      <div class="body a" data-a="up" data-t="3.76">Compare all <b class="hl">18</b> candidates</div>
      <div class="faces18 a" data-a="pop" data-t="4.64" style="margin:20px 0 22px;justify-content:start">${FACES18}</div>
      <div class="h2 a" data-a="up" data-t="7.6">Numbers don’t vote. <span class="mark">You do.</span></div>` },
    sources([
      '<b>IMF World Economic Outlook</b>, Oct 2026 (IMF DataMapper): inflation, growth, government debt. 2026 figures are IMF estimates. The year a president took over counts for the new president',
      '<b>Central Bank of Nigeria</b> official rates: 30 May 2007 ₦125.73; May 2010 ₦148.31; 25 May 2015 ₦196.50; 30 May 2023 ₦461.10; 2024 high ₦1,688; 18 Dec 2026 ₦1,396.49',
      '<b>Petrol</b>: published pump-price history (WithinNigeria, Jul 2026); Lagos price Dec 2026 (Nairametrics, Punch)',
      'Photos: <b>Nairametrics</b>; Wikimedia Commons: World Economic Forum (CC BY-SA 2.0), Bayo Omoboriowo (CC BY-SA 4.0), Nosa Asemota (CC BY-SA 4.0)',
    ]),
  ],
});
window.NARRATION['four-presidents'] = [
  ['urgent',  "In twenty oh-seven, one dollar cost about a hundred and twenty-six naira. Today, it's about one thousand, four hundred. What happened? Four presidents, by the numbers."],
  ['calm',    "Since twenty oh-seven, Nigeria has had four presidents: Umaru Yar'Adua, Goodluck Jonathan, Muhammadu Buhari, and Bola Tinubu, who is running again. Same five numbers for each."],
  ['serious', "Number one: the naira. A dollar cost a hundred and twenty-six naira when Yar'Adua took office, a hundred and forty-eight when Jonathan took over, and a hundred and ninety-seven when Buhari did. When Tinubu came in, four hundred and sixty-one. After the exchange rate was unified, it peaked near one thousand, seven hundred in twenty twenty-four. Now it's about one thousand, four hundred."],
  ['serious', "Number two: petrol. Seventy-five naira a litre in May twenty oh-seven, and Yar'Adua cut it to sixty-five. Under Jonathan, it was eighty-seven by twenty fifteen. When Buhari left, about a hundred and ninety. Tinubu ended the fuel subsidy on his first day. This month, it's about one thousand, one hundred in Lagos."],
  ['serious', "Number three: prices. Inflation averaged about ten percent a year under Yar'Adua, eleven under Jonathan, and fourteen under Buhari. In Tinubu's first three years, it averaged twenty-seven. The IMF expects about sixteen this year."],
  ['serious', "Number four: growth. The economy grew about eight percent a year under Yar'Adua, and six under Jonathan. Under Buhari, it barely grew, with two recessions. Under Tinubu so far, about four percent a year."],
  ['serious', "Number five: government debt, as a share of the whole economy. About six percent under Yar'Adua. Sixteen when Jonathan left. Thirty when Buhari left. Under Tinubu, thirty-nine in twenty twenty-four, then down to thirty-six last year."],
  ['calm',    "Context matters. Oil prices crashed in twenty fourteen and again in twenty twenty, when COVID hit. Tinubu's government says ending the subsidy and unifying the exchange rate were needed reforms. Critics say ordinary Nigerians paid the price."],
  ['fired',   "Only one of these four is on the ballot on January sixteenth. Compare all eighteen candidates on Naija Decides. Numbers don't vote. You do."],
  ['calm',    'The sources are on screen.'],
];
/* ---------------- Is Atiku off the ballot? Court of Appeal ruling of 23 Dec 2026, both sides, INEC's ballot answer. ---------------- */
const phH = (img, credit, h, pos = 'center', kx = 1) => `<div class="nb-photo a" data-a="pop" data-t=".12" style="aspect-ratio:auto;height:${h}px"><img class="kb" data-kx="${kx}" src="${img}" alt="" style="object-position:${pos}"><span class="pcred">${credit}</span></div>`;
const pillAt = (t, html, claim) => `<div class="nb-pill a ${claim ? 'claim' : ''}" data-a="up" data-t="${t}" style="font-size:31px">${html}</div>`;
window.VIDEOS.push({
  id: 'atiku-ballot',
  voice: 'eleven',
  title: 'Is Atiku off the ballot?',
  caption: "Is Atiku off the ballot? 🇳🇬 On Wednesday 23 December the Court of Appeal upheld the judgment voiding the ADC leadership and the primary he won. The ADC says he remains its candidate and is going to the Supreme Court. INEC says all 18 party logos are already on the ballot paper, whatever the courts decide. No Supreme Court date has been reported yet, so don't share \"he's out\" or \"he's cleared\" until it rules.\n\nWho should have the last word here: the courts, or the voters? 👇\n\nSources: Punch, Channels, The Sun, Premium Times, Tribune (23 Dec 2026); INEC's Mohammed Haruna via Punch (11 Dec 2026). Full facts on all 18 candidates on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #Atiku #ADC #INEC",
  scenes: [
    { dur: 9, cls: 'nb', cap: true, html: `${nbBg('site/news/n645.jpg')}
      <div class="brk a" data-a="pop"><i></i>Court ruling · Wed 23 Dec</div>
      <div class="gap-s"></div>
      ${phH('site/news/n645.jpg', 'Photo: Punch', 600, 'center 20%')}
      <div class="h1 a" data-a="up" data-t=".1" style="font-size:118px;margin-top:30px">Is Atiku <span class="mark">off the ballot?</span></div>
      ${pillAt(2.24, 'Court <span>His ticket is void</span>')}
      ${pillAt(5.36, 'ADC <span>He’s still running</span>', true)}` },
    { dur: 16, cls: 'nb', cap: true, html: `${nbBg('site/news/n42.jpg')}
      ${nbTop('1', 'The ruling', 'Court of Appeal · Abuja', 'red')}
      ${phH('site/news/n42.jpg', 'David Mark and Atiku Abubakar · Photo: National Update', 500, 'center 30%')}
      <div class="nb-head a" data-a="up" data-t="4.96">ADC leaders <span class="y">did not take office lawfully</span></div>
      <div class="gap-s"></div>
      <div class="check a" data-a="left" data-t="11.4"><div class="n" style="background:var(--red);color:#fff">✕</div><div class="t">The primary Atiku won: <b>void</b></div></div>
      <div class="check a" data-a="left" data-t="13.04"><div class="n" style="background:var(--red);color:#fff">✕</div><div class="t">INEC <b>should not recognise</b> its candidates</div></div>` },
    { dur: 16, cls: 'nb', cap: true, html: `${nbBg('site/news/n531.jpg')}
      ${nbTop('2', 'The fight', 'Who runs the ADC?')}
      ${phH('site/news/n531.jpg', 'Nafiu Bala Gombe · David Mark · Photo: Daily Post', 470, 'center 20%')}
      <div class="nb-head a" data-a="up" data-t="3.92"><span class="y">Gombe</span> sued the <span class="y">Mark</span> leadership</div>
      <div class="a" data-a="stamp" data-t="10.56" style="width:fit-content;margin-top:34px"><span class="stamp amber" style="font-size:60px;white-space:nowrap;transform:rotate(-3deg)">Neither, says the court</span></div>
      <div class="body a" data-a="up" data-t="13.84" style="margin-top:58px;font-size:38px;white-space:nowrap">Gombe’s tenure <b>ended 11 October</b></div>` },
    { dur: 17, cls: 'nb', cap: true, html: `${nbBg('site/news/n469.jpg')}
      ${nbTop('3', 'Who says what?', 'ADC · APC')}
      <div class="card a" data-a="left" data-t="2.08" style="border-color:var(--adc)"><div class="small">ADC · going to the Supreme Court</div><div class="h3">“Atiku Abubakar remains our presidential candidate”</div><div class="sub a" data-a="up" data-t="5.12" style="margin-top:12px">It says the judges did not rule on individual candidates</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="10.8" style="border-color:var(--apc)"><div class="small">APC · national secretary Ajibola Basiru</div><div class="h3">Courts have ruled candidates out before. “We must respect it”</div></div>
      ${pillAt(12.88, 'Tribune · The Sun <span>23 Dec</span>', false).replace('Tribune', 'Claims · Tribune')}` },
    { dur: 20, cls: 'nb', cap: true, html: `${nbBg('site/news/n469.jpg')}
      ${nbTop('4', 'Your ballot paper', 'INEC · Supreme Court', 'gold')}
      ${phH('site/news/n469.jpg', 'Photo: Punch', 310, 'center 35%', -1)}
      <div class="nb-head a" data-a="up" data-t="4.64"><span class="y">18 of 18</span> party logos already on it</div>
      <div class="gap-s"></div>
      <div class="check a" data-a="left" data-t="9.36"><div class="n tick">✓</div><div class="t">You’ll still see the <b>ADC</b></div></div>
      <div class="check a" data-a="left" data-t="11.76"><div class="n" style="background:var(--gold);color:#021">?</div><div class="t"><b>Not settled:</b> can Atiku stand as its candidate?</div></div>
      <div class="check a" data-a="left" data-t="15.76"><div class="n" style="background:var(--white);color:#021">⚖</div><div class="t"><b>Supreme Court</b> decides. No date yet</div></div>` },
    { dur: 13, cap: true, cls: 'capd', html: `
      ${footage('abuja', 438, 3, .7, ABJ)}
      <div class="kicker a" data-a="up">Until the Supreme Court rules</div>
      <div class="h2 a" data-a="up" data-t=".32" style="font-size:92px">Don’t share</div>
      <div class="check a" data-a="left" data-t="1.12"><div class="n" style="background:var(--red);color:#fff">✕</div><div class="t">“He’s out”</div></div>
      <div class="check a" data-a="left" data-t="2.4"><div class="n" style="background:var(--red);color:#fff">✕</div><div class="t">“He’s cleared”</div></div>
      <div class="gap"></div>
      <div class="h2 a" data-a="up" data-t="5.76" style="font-size:92px">Who should have the <span class="mark">last word?</span></div>
      <div class="gap-s"></div>
      <div class="h3 a" data-a="up" data-t="7.92"><span class="gold">The courts</span> or <span class="hl">the voters</span>?</div>` },
    sources([
      '<b>Punch</b>, <b>Channels</b>, <b>The Sun</b> and <b>Premium Times</b>, 23 Dec 2026: Court of Appeal judgment on the ADC leadership (lead judgment by Justice Olubukola Banjoko)',
      '<b>Tribune</b> and <b>Daily Post</b>, 23 Dec 2026: ADC campaign statement; Atiku’s aide Paul Ibe · <b>The Sun</b>, 23 Dec 2026: APC national secretary Ajibola Basiru',
      '<b>Punch</b>, 11 Dec 2026: INEC commissioner Mohammed Haruna on the ballot papers and pending court cases',
      'Photos: Punch, National Update, Daily Post · Footage: Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['atiku-ballot'] = [
  ['urgent',  "Is Atiku off the ballot? A court just upheld a ruling that voids his ticket. His party says he's still running. Here's what it means for your vote."],
  ['serious', "On Wednesday, the Court of Appeal in Abuja backed a judgment from November. It says the ADC leaders who ran the primary Atiku won did not take office lawfully. So everything they did is void, and INEC should not recognise the candidates they named."],
  ['serious', "At the heart of it is a fight over who runs the party. Nafiu Bala Gombe, a former deputy chairman, sued the leadership of David Mark. But here's the twist. The court says Gombe can't lead the party either. His tenure ended in October."],
  ['calm',    "So who says what? The ADC is going to the Supreme Court. It says the judges did not rule on individual candidates, and Atiku remains its candidate. The APC's national secretary says courts have ruled candidates out before, and the law must be respected."],
  ['serious', "Now, your ballot paper. INEC said earlier this month that all eighteen party logos are already on it, whatever the courts decide. So you'll still see the ADC. What's not settled is whether Atiku can stand as its candidate. The Supreme Court has the final word, and no date has been reported yet."],
  ['urgent',  "So don't share \"he's out\", or \"he's cleared\", until the Supreme Court rules. Who should have the last word here: the courts, or the voters? Tell us in the comments, and follow, so you don't miss the update."],
  ['calm',    'The sources are on screen.'],
];

/* ---------------- Is your school closing for the election? NUC, 22 Dec 2026. No candidates. ---------------- */
window.VIDEOS.push({
  id: 'school-break',
  voice: 'eleven',
  title: 'Is your school closing for the election?',
  caption: "Seven weeks off school for the election? 🎓🇳🇬 The National Universities Commission says it never ordered that. Each university's senate decides whether to change its own calendar.\n\nWhy it matters: you can only vote at the polling unit where you're registered.\n\n1️⃣ Check your school's official channels, not a WhatsApp forward\n2️⃣ Find your polling unit: cvr.inecnigeria.org/pu\n3️⃣ Collect your PVC by Thursday 31 December, and plan to be in the right town on Saturday 16 January\n\nWhere are you registered: home or campus? 👇 Tag a coursemate.\n\nSources: NUC statement of 22 Dec via The Sun (23 Dec 2026); INEC notices via Punch and Daily Trust (Dec 2026). Full facts on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NigerianStudents #PVC #INEC",
  scenes: [
    { dur: 9, cap: true, cls: 'capd', html: `
      <div class="h1 a" data-a="up" data-t=".02" style="font-size:124px">7 weeks off school <span class="mark">for the election?</span></div>
      <div class="gap-s"></div>
      <div class="stf-chat a" data-a="pop" data-t=".5">
        <div class="stf-fwd">↪ Forwarded many times <span class="stf-ex" style="position:static;margin-left:14px">Example</span></div>
        <div class="stf-msg">🚨 ALL universities to close for 7 WEEKS because of election!! Start packing 🧳</div>
        <div class="stf-meta">21:47 ✓✓</div>
      </div>
      <div class="gap-s"></div>
      <div class="stf-stamp a" data-a="stamp" data-t="7.6" style="width:fit-content"><span class="stamp" style="white-space:nowrap;font-size:78px">Never ordered</span></div>` },
    { dur: 14, cls: 'nb', cap: true, html: `${nbBg('site/news/n639.jpg')}
      ${nbTop('?', 'So who decides?', 'NUC · 22 Dec')}
      ${phH('site/news/n639.jpg', 'Photo: The Sun', 600, 'center 40%')}
      <div class="nb-head a" data-a="up" data-t="6.28">Each university <span class="y">decides for itself</span></div>
      ${pillAt(11.6, 'Your school <span>may break, or may not</span>', true)}` },
    { dur: 13, cap: true, cls: 'capd', html: `
      ${footage('lagos', 624, 11, .8, LAG)}
      <div class="h2 a" data-a="up" data-t=".1" style="font-size:92px">You can only vote <span class="mark">where you’re registered</span></div>
      <div class="gap"></div>
      <div class="card a" data-a="left" data-t="4.8"><div class="small">Registered near campus</div><div class="h3">Home for the break?<br><span class="red">Can’t vote</span></div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="9.52"><div class="small">Registered at home</div><div class="h3">Stuck in school?<br><span class="red">Can’t vote</span></div></div>` },
    { dur: 17, cap: true, cls: 'capd', html: `
      ${photoBg('site/news/n561.jpg')}
      <div class="dyk-shade"></div>
      <div class="h2 a" data-a="up" data-t=".1">Do this <span class="mark">now</span></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="1.84"><div class="small">1 · Your school</div><div class="h3">Check its official channels</div><div class="sub" style="margin-top:6px">Not a WhatsApp forward</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="6.68"><div class="small">2 · Your polling unit</div><div class="h3">cvr.inecnigeria.org/pu</div></div>
      <div class="gap-s"></div>
      <div class="card a" data-a="left" data-t="10.6" style="border-color:var(--gold)"><div class="small">3 · Your PVC</div><div class="h3">By <span class="gold">Thursday 31 December</span></div><div class="sub a" data-a="up" data-t="14.08" style="margin-top:6px">Then be in the right town on <b>16 January</b></div></div>` },
    { dur: 9, cap: true, cls: 'capd', html: `
      ${footage('abuja', 438, 6, .7, ABJ)}
      <div class="kicker a" data-a="up">Where are you registered?</div>
      <div class="h1 a" data-a="up" data-t="1.6" style="font-size:170px">Home <span class="gold">or</span></div>
      <div class="h1 a" data-a="up" data-t="2.4" style="font-size:170px"><span class="mark">campus?</span></div>
      <div class="gap"></div>
      <div class="h3 a" data-a="up" data-t="4.72">Tag a coursemate 👇</div>` },
    sources([
      '<b>The Sun</b>, 23 Dec 2026: NUC statement signed by Rita N. Okonjo, after its 22 December meeting with vice-chancellors',
      '<b>Punch</b> and <b>Daily Trust</b>, Dec 2026: INEC on PVC collection at local government offices until 31 December, except public holidays',
      '<b>INEC</b>: polling unit locator, cvr.inecnigeria.org/pu · The WhatsApp message is an example we made, not a real one',
      'Photos: The Sun, Daily Trust · Footage: Aduragbemi Akinboye, Abuja Drone Boys (Pexels)',
    ]),
  ],
});
window.NARRATION['school-break'] = [
  ['urgent',  "Seven weeks off school for the election? If you heard that every university is closing, hold on. The regulator says it never ordered it."],
  ['serious', "On December twenty-second, the National Universities Commission met vice-chancellors. The decision: each university's senate will decide whether to change its own calendar. So your school may take a break, or it may not."],
  ['serious', "Why does it matter? You can only vote at the polling unit where you're registered. Registered near campus, but home for the break? You can't vote from home. Registered at home, but stuck in school? Same problem."],
  ['calm',    "So do this now. One: check your school's official channels, not a WhatsApp forward. Two: find your polling unit on INEC's website. Three: collect your PVC by December thirty-first, and plan to be in the right town on January sixteenth."],
  ['fired',   "Where are you registered: home, or campus? Tell us in the comments, and tag a coursemate who still thinks school is closing for seven weeks."],
  ['calm',    'The sources are on screen.'],
];
/* <explainers> */
/* ================= Explainers, late Dec 2026 – 16 Jan 2027 =================
   Elements carry data-say="words": they appear when the narrator says those words (see studio.js). */
const XC = { APC:'#5bb8ff', ADC:'#ff9f43', NDC:'#3dff9a', APM:'#9fd3ff', AAC:'#ff5b5b', SDP:'#ff7ac8', ADP:'#ffd27a', PRP:'#ff5050' };
const xS = (html) => ({ dur: 4, cap: true, cls: 'capd', html });
const xBg = (img, pos) => photoBg(img, pos) + '<div class="dyk-shade xlite"></div>';
// Drawn power lines (no photo needed): three pylons under a warm evening sky.
const xPylon = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="#02120a" stroke-width="9" stroke-linecap="round"><path d="M0 0L-90 620M0 0L90 620M-150 130H150M-190 230H190M-30 210L62 430M30 210L-62 430M-62 430L90 620M62 430L-90 620M-150 130L0 70L150 130M-190 230L0 170L190 230"/></g>`;
const xWires = (a, b, s) => [[-150,130],[150,130],[-190,230],[190,230]].map(([dx, dy]) => { const x1 = a[0] + dx * a[2], y1 = a[1] + dy * a[2], x2 = b[0] + dx * b[2], y2 = b[1] + dy * b[2]; return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.max(y1, y2) + s} ${x2} ${y2}" fill="none" stroke="#02120a" stroke-width="4"/>`; }).join('');
const xGrid = () => { const A = [210, 1130, 1.25], B = [640, 1330, .8], C = [900, 1460, .5]; return `<svg class="xgrid" viewBox="0 0 1080 1920" preserveAspectRatio="none"><defs><linearGradient id="xsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04261a"/><stop offset=".45" stop-color="#0c5a38"/><stop offset=".74" stop-color="#d98a1f"/><stop offset=".86" stop-color="#7a3a0c"/><stop offset="1" stop-color="#04140c"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#xsky)"/><path d="M0 1720Q540 1640 1080 1730V1920H0Z" fill="#02120a"/>${xWires([-260, 980, 1.6], A, 90)}${xWires(A, B, 60)}${xWires(B, C, 34)}${xPylon(...A)}${xPylon(...B)}${xPylon(...C)}</svg><div class="xgrid-sh"></div>`; };
const xH = (html, size = 92, say = '') => `<div class="h2 a" data-a="up" ${say ? `data-say="${say}"` : 'data-t=".05"'} style="font-size:${size}px">${html}</div><div class="gap-s"></div>`;
const xC = (say, small, h3, sub = '', gold = 0) => `<div class="card a" data-a="left" data-say="${say}" style="padding:26px 36px;margin-bottom:22px${gold ? ';border-color:var(--gold)' : ''}">${small ? `<div class="small">${small}</div>` : ''}<div class="h3" style="font-size:60px">${h3}</div>${sub ? `<div class="sub" style="font-size:36px;margin-top:6px">${sub}</div>` : ''}</div>`;
const xR = (k, name, party, text, say) => `<div class="cand a" data-a="left" data-say="${say}" style="--c:${XC[party]};padding:20px 24px;gap:26px;margin-bottom:22px"><div class="ph" style="width:168px;height:168px;background-image:url('site/photos/${k}.jpg')"></div><div><div class="meta" style="margin:0 0 8px"><span class="party">${party}</span>${name}</div><div class="h3" style="font-size:46px;line-height:1.1">${text}</div></div></div>`;
const xN = (img, credit, num, tag, sub, heads, pill, pos = 'center 30%', h = 640) => ({ dur: 4, cap: true, cls: 'nb', html: `${nbBg(img)}
      ${nbTop(num, tag, sub)}
      ${phH(img, credit, h, pos)}
      ${heads.map(([say, html]) => `<div class="nb-head a" data-a="up" ${say ? `data-say="${say}"` : 'data-t=".4"'}>${html}</div>`).join('')}
      ${pill ? `<div class="nb-pill a ${pill[2] ? 'claim' : ''}" data-a="up" data-say="${pill[0]}" style="font-size:30px">${pill[1]}</div>` : ''}` });
const xBar = (sayP, promised, sayR, real, pct, col = 'var(--gold)') => `<div class="xb a" data-a="left" data-say="${sayP}"><div class="xb-l">Promised in 2022</div><div class="xb-t"><i class="a" data-a="bar" data-w="100" data-say="${sayP}" style="background:rgba(255,255,255,.28)"></i><b>${promised}</b></div></div>
      <div class="xb a" data-a="left" data-say="${sayR}"><div class="xb-l">So far</div><div class="xb-t"><i class="a" data-a="bar" data-w="${pct}" data-say="${sayR}" style="background:${col}"></i><b>${real}</b></div></div>`;
const xFaces = (keys, say) => `<div class="xf a" data-a="pop" data-say="${say}">${keys.map(k => `<i style="background-image:url('site/photos/${k}.jpg')"></i>`).join('')}</div>`;
const xAsk = (bg, kicker, big, say2, small) => xS(`${bg}
      <div class="kicker a" data-a="up">${kicker}</div>
      <div class="h1 a" data-a="up" data-t=".5" style="font-size:132px">${big}</div>
      <div class="gap"></div>
      <div class="h3 a" data-a="up" data-say="${say2}">${small}</div>`);
const XREST = ['abbas','adebayo','adebisi','adenuga','agada','duke','nkem','nwanyanwu','okereke','okwori','omo-aje','onor','kyusuf'];
const xPush = (id, title, caption, scenes, nar) => { const old = window.VIDEOS.findIndex(v => v.id === id); if (old >= 0) window.VIDEOS.splice(old, 1); window.VIDEOS.push({ id, voice: 'eleven', title, caption, scenes }); window.NARRATION[id] = [...nar, ['calm', 'The sources are on screen.']]; };
/* gx */
/* Explainers in the full-screen green look (same shots as the news brief: ph, duo2, bands, stack, art, f18).
   page() a captured article, key line highlighted · bars() two full-width bars · steps() full-width lines, one per phrase */
const PGS = { // image size, then the highlighted lines as [x, y, w, h] in image pixels
  'promise-power': ['Nairametrics', '10 June 2022', [[10, 147, 560, 40]]], 'reality-power': ['Nairametrics', '6 March 2025', [[10, 109, 568, 38], [10, 147, 290, 34]]],
  'reality-meters': ['Nairametrics', '2 October 2026', [[486, 109, 172, 34], [10, 147, 596, 34]]], 'reality-poverty': ['Nairametrics', '10 April 2026', [[10, 109, 500, 38]]],
  'promise-growth': ['BusinessDay', '9 June 2022', [[178, 58, 492, 52]]] };
const page = (key, o = {}) => { const [out, day, mk] = PGS[key], z = 1.5; return nxShot('art', `${nxBk(`site/img/${key}.jpg`)}<div class="paper page"><div class="mast"><b>${out}</b><span>${day}</span></div><div class="pg" ${o.hl ? `data-say="${o.hl.replace(/'/g, '&#39;')}"` : ''}><img src="site/img/${key}.jpg" alt="" style="margin-top:-${Math.round((o.cut || 46) * z)}px">${mk.map(([x, y, w, h]) => `<i class="mk" style="left:${x * z}px;top:${Math.round((y - (o.cut || 46)) * z)}px;width:${w * z}px;height:${h * z}px"></i>`).join('')}</div></div>`, o); };
const bars = (img, ...xs) => { const o = Array.isArray(xs[xs.length - 1]) ? {} : xs.pop(); if (xs.length > 2 && !o.y) o.y = 560; return nxShot(o.tight ? 'barsh tight' : 'barsh', `${img === 'GRID' ? xGrid() : `${nxBk(img)}<div class="pic" style="--h:1130px"><img src="${img}" alt="" style="object-position:${o.pos || 'center'}"></div>`}<div class="bars"${o.y ? ` style="--y:${o.y}px"` : ''}>${xs.map(([say, l, v, pct, cls]) => `<div class="r ${cls || ''}" data-in="left" data-say="${say}"><i class="a" data-a="bar" data-w="${pct}" data-say="${say}"></i><small>${l}</small><b>${v}</b></div>`).join('')}</div>`, { say: xs[0][0], ...o }); };
const steps = (img, list, o0 = {}, o = { head: 'Ask <span class="y">all of them</span>', ...o0 }) => nxShot('stepsh', `${nxBk(img)}<div class="pic" style="--h:1500px;opacity:.55"><img src="${img}" alt="" style="object-position:${o.pos || 'center'}"></div><div class="steps">${list.map(([say, n, t, sub, y]) => `<div class="s${y ? ' y' : ''}" data-in="left" data-say="${say}">${n ? `<em>${n}</em>` : ''}<div>${t}${sub ? `<small>${sub}</small>` : ''}</div></div>`).join('')}</div>`, o);
const votes = (a, b, o = {}) => nxShot('votesh', `<div class="votes"><div data-in="left" data-say="${a[0]}">${a[1]}</div><div data-in="right" data-say="${b[0]}">${b[1]}</div></div>`, o);
/* plan() one candidate, same size and style for everyone · rest() the others' faces · foot() full-screen footage */
const plan = (img, name, party, say, credit, pts, pos) => nxShot('plan', `${nxBk(img)}<div class="pic mid" style="--h:860px;--y:286px"><img src="${img}" alt="" style="object-position:${pos || 'center'}"></div><div class="low"><div class="nm" data-in="up" data-i="0">${name}<small>${party}</small></div><div class="pts">${pts.map(([w, t]) => `<div data-in="left" data-say="${w}">${t}</div>`).join('')}</div></div>`, { say, credit: 'Photo: ' + credit });
const rest = (keys, o = {}) => { const c = keys.length > 12 ? 5 : 4; return nxShot('faces', `<div class="rest" style="--w:${Math.floor((1080 - 4 * (c - 1)) / c)}px;--rh:227px">${keys.map(k => `<img src="site/photos/${k}.jpg" alt="">`).join('')}</div>`, o); };
const foot = (name, n, off, rate, o = {}) => nxShot('foot', footage(name, n, off, rate), o);
const sheet = (list, tot, o = {}) => nxShot('sheeth', `<div class="sheet">${list.map((q, i) => `<div data-in="left" data-i="${i}"><em>${i + 1}</em>${q}<b>/10</b></div>`).join('')}<div class="tot" data-in="left" data-i="${list.length}">Total<b>/${tot}</b></div></div>`, o);
const tix = (rows, o = {}) => nxShot('tixh', `<div class="tix">${rows.map(([k, c, m, p], i) => `<div data-in="left" data-i="${i}"><img src="site/photos/${k}.jpg" alt=""><span><b>${c}</b><em>with ${m}</em></span><u>${p}</u></div>`).join('')}</div>`, o);
const P18 = [['abbas','ADP'],['adebayo','SDP'],['adebisi','DLA'],['adenuga','BP'],['agada','YPP'],['atiku','ADC'],['duke','PRP'],['makinde','APM'],['nwanyanwu','ZLP'],['obi','NDC'],['nkem','NRM'],['okereke','LP'],['okwori','NDP'],['omo-aje','AA'],['onor','PDP'],['sowore','AAC'],['tinubu','APC'],['kyusuf','APP']];
const p18 = (o = {}) => nxShot('p18h', `<div class="p18">${P18.map(([k, p]) => `<div><img src="site/photos/${k}.jpg" alt=""><b>${p}</b></div>`).join('')}</div>`, o);
const chat = (msg, time, o = {}) => nxShot('chath', `<div class="cw"><div class="stf-chat"><div class="stf-fwd">↪ Forwarded many times <span class="stf-ex" style="position:static;margin-left:14px">Example</span></div><div class="stf-msg">${msg}</div><div class="stf-meta">${time} ✓✓</div></div></div>`, o);

xPush('promise-vs-reality', 'Promised vs delivered',
  "12% growth. 15,000 megawatts. An end to extreme poverty. That's what Bola Tinubu promised in 2022. Here's the record so far. 🇳🇬\n\n⚡ Power: 15,000 MW promised. Record so far: 5,802 MW (Mar 2025)\n📈 Growth: 12% a year promised. Best quarter: 4.99% (Q3 2026), the fastest in five years\n🏠 Extreme poverty: World Bank says poverty rose from 56% to 63%\n✅ Fuel subsidy: ended, as promised\n✅ Student loans: over 1.6 million paid out\n\nWhy only him? He's the only one of the 18 candidates with a record as president. The others' plans are on Naija Decides too.\n\nKept or broken? 👇\n\nSources: Nairametrics (TCN, NERC, NBS, World Bank, NELFUND), BusinessDay, ThisDay, TheCable. Link in bio. #Nigeria2027 #NigeriaDecides2027 #Tinubu #NaijaPolitics #FactCheck",
  [
    nx('', '', '', '', [
      ph('assets/fourp/lagos.jpg', { xl: 1, name: 'The promise', head: '12% <span class="y">growth</span>', credit: 'Photo: Nairametrics' }),
      page('promise-power', { say: 'Fifteen thousand', hl: 'thousand megawatts', xl: 1, head: '15,000 <span class="y">MW</span>' }),
      ph('assets/fourp/market.jpg', { say: 'An end', xl: 1, head: 'End extreme <span class="y">poverty</span>', credit: 'Photo: Nairametrics' }),
      ph('site/news/n621.jpg', { say: "That's what was promised", h: 1120, y: 90, pos: 'center 20%', name: 'Bola Tinubu’s promises', role: 'From his 2022 campaign', credit: 'Photo: Punch' }),
      bands([['assets/fourp/lagos.jpg', 'Growth'], ['assets/gx/power-yard.jpg', 'Power'], ['assets/fourp/market.jpg', 'Poverty', 'center 70%']], { say: 'So what', h: 620, head: 'What did <span class="y">we get?</span>' }),
    ]),
    nx('1', 'The only presidential record', 'of the 18 candidates', '', [
      ph(B4 + 'tinubu2.jpg', { name: 'Bola Tinubu', role: 'APC candidate, president since May 2023', credit: 'Photo: Punch' }),
      page('promise-growth', { say: 'in his last campaign', hl: 'last campaign', head: 'His <span class="y">2022 promises</span>' }),
      f18({ say: "We're checking him", head: '1 of 18 has <span class="y">been president</span>', pill: 'The other 17 have not held the job' }),
    ]),
    nx('2', 'Power', 'Promised vs delivered', '', [
      page('promise-power', { hl: 'fifteen thousand megawatts', head: 'Promised: <span class="y">15,000 MW</span>' }),
      page('reality-power', { say: 'The most the grid', hl: 'ever carried', head: 'Record so far: <span class="y">5,802 MW</span>' }),
      bars('GRID', ['is about five', 'Promised in 2022', '15,000 MW', 100], ['five thousand eight', 'Best so far · March 2025', '5,802 MW', 38.7, 'gold']),
      page('reality-meters', { say: 'every bill would come', hl: 'Four point eight', head: '4.8 million <span class="y">have no meter</span>' }),
    ]),
    nx('3', 'The economy', 'Promised vs delivered', '', [
      ph('assets/fourp/naira-dollars.jpg', { head: 'How fast is it <span class="y">growing?</span>' }),
      page('promise-growth', { say: 'The promise', hl: 'twelve percent', head: 'Promised: <span class="y">12% a year</span>' }),
      bars('assets/fourp/lagos.jpg', ['The best quarter', 'Promised, every year', '12%', 100], ['four point nine nine', 'Best quarter · Q3 2026 · NBS', '4.99%', 41.6, 'now']),
      ph('assets/fourp/cbn.jpg', { say: "That's the fastest", head: 'Fastest in <span class="y">five years</span>', pill: 'But far behind the target', credit: 'Photo: Nairametrics' }),
    ]),
    nx('4', 'Extreme poverty', 'Promised vs delivered', '', [
      ph('assets/fourp/market.jpg', { head: 'The promise: <span class="y">end it</span>', credit: 'Photo: Nairametrics' }),
      page('reality-poverty', { say: 'But the World Bank', hl: 'poverty went', head: 'World Bank: <span class="y">it rose</span>' }),
      bars('assets/fourp/market.jpg', ['fifty-six percent', 'Below the poverty line · 2023', '56%', 56], ['sixty-three percent', 'Below the poverty line · 2025', '63%', 63, 'gold'], { pos: 'center 80%' }),
    ]),
    nx('✓', 'What was kept', 'Promised vs delivered', '', [
      ph(B4 + 'pump.jpg', { head: 'Promise: end <span class="y">fuel subsidy</span>', credit: 'Photo: Nairametrics', pos: '64% center' }),
      ph(B4 + 'tinubu3.jpg', { say: 'and he did it', name: '29 May 2023', head: 'Kept, <span class="y">on day one</span>', credit: 'Photo: Punch' }),
      ph('site/news/n639.jpg', { say: 'He promised student loans', name: 'Student loans', head: 'Kept: 1.6 million+ <span class="y">paid out</span>', pill: '₦375 billion by November · NELFUND', credit: 'Photo: The Sun' }),
    ]),
    nx('?', 'Your verdict', 'Comment one word', 'gold', [
      ph('site/news/n330.jpg', { h: 1120, y: 90, name: 'His government says', head: 'Reforms are <span class="y">starting to pay off</span>', credit: 'Photo: Punch', pos: '70% center' }),
      ph('assets/fourp/nozzle.jpg', { say: 'His critics', name: 'His critics say', head: 'Families paid <span class="y">too high a price</span>', credit: 'Photo: Nairametrics' }),
      votes(['kept', 'Kept?'], ['or broken', 'Broken?'], { say: "what's your verdict" }),
    ]),
    sources([
      'Promises: <b>BusinessDay</b> (12% growth, Jun 2022), <b>Nairametrics</b> (15,000 MW, Jun 2022), <b>ThisDay</b> and <b>TheCable</b> (Oct 2022 manifesto)',
      'Record: <b>TCN</b> peak of 5,801.84 MW, Mar 2025; <b>NERC</b> meters, Q2 2026; <b>NBS</b> GDP, Q3 2026; <b>World Bank</b> poverty, Apr 2026; <b>NELFUND</b>, Nov 2026 (all via Nairametrics)',
      'On-screen articles: <b>Nairametrics</b> and <b>BusinessDay</b>, as published · Photos: Punch, The Sun, Nairametrics',
    ]),
  ], [
    ['urgent',  "Twelve percent growth. Fifteen thousand megawatts. An end to extreme poverty. That's what was promised in twenty twenty-two. So, what did we get?"],
    ['calm',    "These were Bola Tinubu's promises in his last campaign. We're checking him because he's the only one of the eighteen candidates with a record as president."],
    ['serious', "Power. The promise: fifteen thousand megawatts. The most the grid has ever carried is about five thousand eight hundred. He also promised that every bill would come from a meter. Four point eight million customers still don't have one."],
    ['serious', "The economy. The promise: twelve percent growth a year. The best quarter so far: four point nine nine percent. That's the fastest in five years, but it's far behind the target."],
    ['serious', "Extreme poverty. The promise: end it. But the World Bank says poverty went from fifty-six percent of Nigerians in twenty twenty-three, to sixty-three percent in twenty twenty-five."],
    ['hopeful', "Now, what was kept. He promised to end the fuel subsidy, and he did it on his first day. He promised student loans, and more than one point six million have been paid out."],
    ['calm',    "His government says the reforms are starting to pay off. His critics say families paid too high a price. So what's your verdict: kept, or broken? Tell us in the comments."],
  ]);

xPush('solutions-power', 'Who would fix your light?',
  "Who would fix your light? 💡 18 candidates want to be president. Here's what we found in their plans on power, in alphabetical order.\n\n🔹 Adebayo (SDP): 75,000 MW from gas, solar and hydro, plus mini-grids\n🔹 Atiku (ADC): prepaid meters, no more estimated bills, freeze tariff rises\n🔹 Makinde (APM): state electricity markets, cheaper first 50 units a month for vulnerable homes\n🔹 Obi (NDC): more than 10,000 MW, solar and mini-grids\n🔹 Sowore (AAC): 24-hour power as a national goal, renewables\n🔹 Tinubu (APC): 10,000 MW at peak by 2031, 7 million more meters, dedicated power for industry\n\nWe didn't find a detailed power plan from the other 12 in the reports we checked. Seen one? Drop it below 👇\n\nSources: Premium Times (14 Dec 2026), Punch, Vanguard, NAN, allAfrica, NERC. Full plans on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NEPA #Electricity #NaijaPolitics",
  [
    nx('', '', '', '', [
      ph('assets/gx/blackout.jpg', { xl: 1, head: 'Who would <span class="y">fix your light?</span>', credit: 'Photo: Blueprint' }),
      f18({ say: 'Eighteen candidates', head: '18 people <span class="y">want the job</span>' }),
      stack([['ptpower', '14'], ['gridbp', '16']], { say: "Here's what we found", gap: 330, bk: 'assets/gx/blackout.jpg', head: 'What their <span class="y">plans say</span>' }),
    ]),
    nx('1', 'The problem', 'Why your light goes off', '', [
      art('ptpower', '14', 1, { hl: 'more than thirteen thousand', bk: 'assets/gx/blackout.jpg', head: 'Could make <span class="y">13,625 MW</span>' }),
      bars('GRID', ['But only about', 'What our plants could make', '13,625 MW', 100], ['five thousand four', 'What’s usually available', '5,400 MW', 40, 'gold']),
      art('gridbp', '16', 1, { say: 'And on December', hl: 'national grid collapsed', bk: 'assets/gx/blackout.jpg', head: 'Grid down. <span class="y">Again.</span>', pill: 'It fell again on 17 December' }),
    ]),
    nx('2', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n553.jpg', 'Adewole Adebayo', 'SDP', 'Adewole Adebayo', 'Punch', [['seventy-five thousand', '75,000 megawatts'], ['using gas', 'Gas, solar and hydro'], ['plus mini-grids', 'Mini-grids']], '66% center'),
      plan('site/news/n618.jpg', 'Atiku Abubakar', 'ADC', 'Atiku Abubakar', 'Punch', [['prepaid meters', 'Prepaid meters'], ['no more estimated', 'No estimated bills'], ['freeze on', 'Freeze tariff rises']]),
      plan('site/news/n490.jpg', 'Seyi Makinde', 'APM', 'Seyi Makinde', 'Daily Post', [['let states', 'States run power markets'], ['cheaper first units', 'Cheaper first units for vulnerable homes']]),
    ]),
    nx('2', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n628.jpg', 'Peter Obi', 'NDC', 'Peter Obi', 'Premium Times', [['more than ten thousand', '10,000+ megawatts'], ['plus solar', 'Solar and mini-grids']]),
      plan('site/news/n552.jpg', 'Omoyele Sowore', 'AAC', 'Omoyele Sowore', 'Punch', [['twenty-four-hour power', '24-hour power as a national goal'], ['using renewables', 'With renewables']]),
      plan('site/news/n612.jpg', 'Bola Tinubu', 'APC', 'Bola Tinubu', 'Premium Times', [['ten thousand megawatts at', '10,000 MW at peak by 2031'], ['seven million', '7 million more meters'], ['dedicated power', 'Dedicated power for industry']]),
    ]),
    nx('3', 'The other 12', 'In the reports we checked', '', [
      rest(XREST.filter(k => k !== 'adebayo'), { head: 'And the <span class="y">other 12?</span>', pill: 'No detailed power plan found, as of 26 December' }),
      foot('phone', 360, 0, 1, { say: 'Seen one', head: 'Seen one? <span class="y">Tell us</span>', pill: 'We’ll add it', credit: 'Footage: Mixkit' }),
    ]),
    nx('?', 'Ask them all', 'Whoever you support', 'gold', [
      steps('assets/gx/blackout.jpg', [['How many megawatts', '1', 'How many megawatts?'], ['By when', '2', 'By when?'], ['who pays', '3', 'And who pays?', '', 1]]),
    ]),
    nx('💡', 'Be honest', 'Tell us in the comments', 'gold', [
      foot('candle', 360, 0, .7, { head: 'How many hours of <span class="y">light today?</span>', pill: 'Hours + your state 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>Premium Times</b>, 14 Dec 2026: how Atiku, Makinde, Obi and Tinubu plan to improve power; NERC figures for Q4 2025',
      '<b>NAN</b>, 8 Sept 2026 (Adebayo) · <b>Vanguard</b>, Dec 2026 (Tinubu’s targets) · <b>Punch</b>, 8 and 19 Dec 2026 (Obi, Sowore) · <b>allAfrica</b>, 17 Nov 2026 (Makinde) · <b>Blueprint</b>, 16 Dec 2026 (grid) · <b>Nairametrics</b>, 2 Oct 2026 (meters)',
      'Candidates shown in alphabetical order by surname. Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Who would actually fix your light? Eighteen candidates want to be president. Here's what we found in their plans."],
    ['serious', "First, the problem. Our power plants could make more than thirteen thousand megawatts. But only about five thousand four hundred is usually available. And on December sixteenth, the national grid collapsed again."],
    ['calm',    "In alphabetical order. Adewole Adebayo: seventy-five thousand megawatts, using gas, solar and hydro, plus mini-grids. Atiku Abubakar: prepaid meters, no more estimated bills, and a freeze on tariff rises. Seyi Makinde: let states run power markets, with cheaper first units for vulnerable homes."],
    ['calm',    "Peter Obi: more than ten thousand megawatts, plus solar and mini-grids. Omoyele Sowore: twenty-four-hour power as a national goal, using renewables. Bola Tinubu: ten thousand megawatts at peak by twenty thirty-one, seven million more meters, and dedicated power for industry."],
    ['calm',    "And the other twelve? We didn't find a detailed power plan from them in the reports we checked. Seen one? Tell us, and we'll add it."],
    ['serious', "Whoever you support, ask three questions. How many megawatts? By when? And who pays?"],
    ['fired',   "Now be honest. How many hours of light did you get today? Tell us in the comments, with your state."],
  ]);

xPush('solutions-security', 'Who has a plan to keep you safe?',
  "More than 15,400 people killed in 12 months, according to the conflict tracker ACLED. So what would each candidate do? In alphabetical order 👇\n\n🔹 Adebayo (SDP): a national command against kidnapping and banditry, state police with national standards\n🔹 Atiku (ADC): special courts for kidnapping, track ransom money, body cameras\n🔹 Makinde (APM): state police with conditions, recovery plans for the hardest-hit areas\n🔹 Obi (NDC): cut abductions by two-thirds, no blanket amnesty, no police escorts for VIPs\n🔹 Sowore (AAC): accountable policing, faster emergency response\n🔹 Tinubu (APC): 50,000 more police, 28,000 more military personnel, 4 new army divisions\n\nSeveral of the other 12 name security as a priority. We didn't find a detailed plan from them in the reports we checked.\n\nWhat would make your area safer?\n\nSources: Premium Times (Dec 2026), ACLED via BBC, Punch. Full plans on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #Security #NaijaPolitics #StatePolice",
  [
    nx('', '', '', '', [
      foot('candle', 360, 0, .8, { xl: 1, head: '<span class="y">15,400+</span> killed in one year', credit: 'Footage: Mixkit' }),
      f18({ say: 'So what would', head: 'What would <span class="y">they do?</span>' }),
    ]),
    nx('1', 'The problem', 'December 2025 to November 2026', '', [
      art('ptsec', '23', 1, { hl: 'tracks conflict', bk: 'site/news/n400.jpg', head: 'Counted by <span class="y">ACLED</span>' }),
      ph('site/news/n400.jpg', { say: 'Almost every candidate', head: 'Almost all say <span class="y">“security first”</span>', credit: 'Photo: Punch', pos: '30% center' }),
      ph('site/news/n412.jpg', { say: 'But how', xl: 1, head: 'But <span class="y">how?</span>', credit: 'Photo: Arise', pos: '6% center' }),
    ]),
    nx('2', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n467.jpg', 'Adewole Adebayo', 'SDP', 'Adewole Adebayo', 'The Sun', [['national command', 'Anti-kidnapping command'], ['state police with national', 'State police, national standards']]),
      plan('site/news/n607.jpg', 'Atiku Abubakar', 'ADC', 'Atiku Abubakar', 'Daily Trust', [['special courts', 'Special courts for kidnapping'], ['tracking ransom', 'Track ransom money'], ['body cameras', 'Body cameras']]),
      plan('site/news/n434.jpg', 'Seyi Makinde', 'APM', 'Seyi Makinde', 'Premium Times', [['state police with conditions', 'State police, with conditions'], ['recovery plans', 'Recovery plans for the worst-hit areas']], '60% center'),
    ]),
    nx('2', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n432.jpg', 'Peter Obi', 'NDC', 'Peter Obi', 'Daily Post', [['cut abductions', 'Cut abductions by two-thirds'], ['no blanket', 'No blanket amnesty'], ['no police escorts', 'No police escorts for VIPs']]),
      plan('site/news/n485.jpg', 'Omoyele Sowore', 'AAC', 'Omoyele Sowore', 'Daily Post', [['police that answer', 'Police that answer to the public'], ['faster emergency', 'Faster emergency response']]),
      plan('site/news/n379.jpg', 'Bola Tinubu', 'APC', 'Bola Tinubu', 'Punch', [['fifty thousand', '50,000 more police'], ['twenty-eight thousand', '28,000 more military'], ['four new army', '4 new army divisions']]),
    ]),
    nx('3', 'The other 12', 'In the reports we checked', '', [
      rest(XREST.filter(k => k !== 'adebayo'), { head: 'And the <span class="y">other 12?</span>', pill: 'Several list security as a priority' }),
      rest(XREST.filter(k => k !== 'adebayo'), { say: "But we didn't", head: 'No detailed <span class="y">plan found</span>', pill: 'As of 26 December' }),
    ]),
    nx('?', 'Ask them all', 'Whoever you support', 'gold', [
      steps('site/news/n400.jpg', [['How many officers', '1', 'How many officers?'], ['By when', '2', 'By when?'], ['who watches', '3', 'And who watches them?', '', 1]]),
    ]),
    nx('💬', 'Your area', 'Tell us in the comments', 'gold', [
      foot('abuja', 438, 0, 1, { head: 'What would make you <span class="y">safer?</span>', pill: 'Police, roads, or something else? 👇', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
    ]),
    sources([
      '<b>Premium Times</b>, Dec 2026: how the leading candidates plan to tackle insecurity, with ACLED’s count (Dec 2025 – Nov 2026) as reported by the BBC',
      '<b>Adebayo’s 2027–2031 manifesto</b> (New Post Africa) · <b>Punch</b>, 8 Dec 2026 (Obi’s 80-page plan) · <b>Premium Times</b>, Oct 2026: profiles of all 18 candidates',
      'Candidates shown in alphabetical order by surname. Photos: credited on screen · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "More than fifteen thousand four hundred people killed in one year. So what would each candidate do about it?"],
    ['serious', "That count is from ACLED, a group that tracks conflict around the world. Almost every candidate says security comes first. But how would they do it?"],
    ['calm',    "In alphabetical order. Adewole Adebayo: a national command against kidnapping and banditry, and state police with national standards. Atiku Abubakar: special courts for kidnapping, tracking ransom money, and body cameras. Seyi Makinde: state police with conditions, and recovery plans for the worst-hit areas."],
    ['calm',    "Peter Obi: cut abductions by two-thirds, no blanket amnesty, and no police escorts for VIPs. Omoyele Sowore: police that answer to the public, and faster emergency response. Bola Tinubu: fifty thousand more police, twenty-eight thousand more military personnel, and four new army divisions."],
    ['calm',    "And the other twelve? Several list security as a priority. But we didn't find a detailed plan from them in the reports we checked."],
    ['serious', "Whoever you support, ask three questions. How many officers? By when? And who watches them?"],
    ['fired',   "What would make your area safer? More police, state police, better roads, or something else? Tell us in the comments."],
  ]);

xPush('candidate-scorecard', 'Score them yourself',
  "Would you hire someone without an interview? 📝 18 people want the biggest job in Nigeria. Score them yourself: 5 questions, 10 marks each.\n\n1️⃣ Experience: what have they run, and how did it go?\n2️⃣ The plan: is it written down, with numbers and dates?\n3️⃣ The money: do they say where it comes from?\n4️⃣ The record: what did they promise before, and deliver?\n5️⃣ Hard questions: do they answer, or dodge?\n\nScreenshot the score sheet and use it on every candidate. Yes, even your favourite.\n\nWhich question matters most to you? Drop the number 👇\n\nFact files on all 18 on Naija Decides: link in bio. Source: Premium Times candidate profiles (Oct 2026). #Nigeria2027 #NigeriaDecides2027 #FirstTimeVoter #NaijaPolitics #Vote",
  [
    nx('', '', '', '', [
      ph('site/news/n21.jpg', { xl: 1, head: 'Would you hire <span class="y">without an interview?</span>', credit: 'Photo: Naija News' }),
      f18({ say: 'Eighteen people', head: '18 people want <span class="y">the biggest job</span>' }),
      foot('phone2', 294, 0, .7, { say: 'So score them', head: 'So <span class="y">score them</span>', pill: '5 questions · 10 marks each', credit: 'Footage: Mixkit' }),
    ]),
    nx('1', 'Experience', '10 marks', '', [
      f18({ head: 'What have they <span class="y">run before?</span>', pill: 'And how did it go?' }),
      ph('assets/b48/tinubu2.jpg', { say: 'One is president', name: 'Bola Tinubu', role: 'APC', head: 'President <span class="y">now</span>', credit: 'Photo: Punch' }),
      ph('site/news/n515.jpg', { say: 'One was vice president', name: 'Atiku Abubakar', role: 'ADC', head: 'Vice president, <span class="y">1999–2007</span>', credit: 'Photo: Daily Post' }),
      bands([['assets/b48/duke.jpg', 'Donald Duke', 'center 38%'], ['assets/b48/makinde.jpg', 'Seyi Makinde', 'center 30%'], ['assets/b48/obi.jpg', 'Peter Obi', 'center 22%']], { say: 'Three more', h: 756, head: 'Governors, <span class="y">past or present</span>' }),
      rest(XREST.filter(k => k !== 'duke').concat('sowore').sort(), { say: 'The rest', head: 'Law, business, media, <span class="y">teaching, activism</span>' }),
    ]),
    nx('2', 'The plan', '10 marks', '', [
      steps('site/news/n21.jpg', [['Is it written', '', 'Is it written down?'], ['numbers and dates', '', 'Numbers and dates?'], ['just big words', '', 'Or just big words?', '', 1]], { head: 'The <span class="y">plan</span>' }),
    ]),
    nx('3', 'The money', '10 marks', '', [
      ph('assets/fourp/naira-dollars.jpg', { head: 'Every promise <span class="y">costs something</span>', credit: 'Photo: Nairametrics' }),
      ph('assets/fourp/cbn.jpg', { say: 'Do they say', head: 'Where will it <span class="y">come from?</span>', credit: 'Photo: Nairametrics' }),
    ]),
    nx('4', 'The record', '10 marks', '', [
      foot('abuja', 438, 1, .7, { head: 'Promised before. <span class="y">Delivered?</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
      steps('site/news/n21.jpg', [['Do they answer', '✓', 'Do they answer?'], ['or dodge', '✕', 'Or dodge?']], { say: 'Question five', head: '5. Hard <span class="y">questions</span>' }),
    ]),
    nx('✓', 'Your score sheet', 'Screenshot this', 'gold', [
      sheet(['Experience', 'The plan', 'The money', 'The record', 'Hard questions'], 50, {}),
    ]),
    nx('💬', 'Which matters most?', 'Tell us in the comments', 'gold', [
      foot('phone2', 294, 0, .7, { head: '1, 2, 3, 4 <span class="y">or 5?</span>', pill: 'Drop the number 👇', credit: 'Footage: Mixkit' }),
      f18({ say: 'The fact files', head: 'All 18, <span class="y">checked</span>', pill: 'naijadecides.vercel.app' }),
    ]),
    sources([
      '<b>Premium Times</b>, Oct 2026: “The men, women seeking to be Nigeria’s president in 2027” (experience of all 18 candidates)',
      'The five questions and the score sheet are ours. We don’t score candidates or tell you who to vote for.',
      'Photos: credited on screen; portraits from campaigns and news outlets · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "Would you hire someone without an interview? Eighteen people want the biggest job in Nigeria. So score them. Five questions, ten marks each."],
    ['calm',    "Question one: experience. What have they run before, and how did it go? One is president now. One was vice president. Three more have been governors. The rest come from law, business, media, teaching and activism."],
    ['calm',    "Question two: the plan. Is it written down? Does it have numbers and dates? Or is it just big words?"],
    ['serious', "Question three: the money. Every promise costs something. Do they say where it'll come from?"],
    ['serious', "Question four: the record. What did they promise before, and what did they deliver? Question five: hard questions. Do they answer them, or dodge?"],
    ['fired',   "That's ten marks a question, fifty in total. Screenshot this sheet, and use it on every candidate. Yes, even your favourite."],
    ['hopeful', "Which question matters most to you? Drop the number in the comments. The fact files on all eighteen are on Naija Decides."],
  ]);

xPush('pvc-last-call', 'Two days left to get your voter card',
  "⏰ Two days left to collect your PVC.\n\n📍 Where: your INEC local government office (Area Council office in the FCT)\n📅 When: Wed 30 and Thu 31 December. INEC says collection ends on Thursday\n🙋🏾 Who: you, in person. Nobody can collect it for you\n📲 Applied for a transfer, an update or a replacement? Check INEC's website: you may be able to download your card\n\nTag the friend who keeps saying \"I'll go tomorrow\" 👇\n\nSources: INEC via Daily Trust (14 Dec 2026), Nairametrics (7 Dec 2026) and Punch. Full guide on Naija Decides: link in bio. #PVC #Nigeria2027 #NigeriaDecides2027 #INEC #GetYourPVC",
  [
    nx('', '', '', '', [
      ph('assets/b48/pvc.jpg', { xl: 1, h: 1200, y: 0, head: '<span class="y">2 days</span> left', credit: 'Photo: Punch' }),
      ph('site/news/n195.jpg', { say: "That's all you have", xl: 1, head: 'Get your <span class="y">voter card</span>', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('1', 'Where and when', 'Collect your PVC', '', [
      ph('site/news/n161.jpg', { head: 'Your INEC <span class="y">local government office</span>', pill: 'In the FCT: your Area Council office', credit: 'Photo: Premium Times' }),
      steps('site/news/n161.jpg', [['Wednesday and', '30', 'Wednesday'], ['Thursday December', '31', 'Thursday', 'The last day, INEC says', 1]], { say: 'When', head: 'Only <span class="y">two days</span>' }),
    ]),
    nx('2', 'Go yourself', 'What to know', '', [
      foot('hourglass', 300, 0, .8, { head: 'Nobody can collect it <span class="y">for you</span>', credit: 'Footage: Mixkit' }),
      foot('phone', 360, 0, 1, { say: 'And if you applied', head: 'Transfer or update? <span class="y">You may download it</span>', pill: 'Check INEC’s website', credit: 'Footage: Mixkit' }),
    ]),
    nx('3', 'Why bother?', '2023, by the numbers', '', [
      bars('site/news/n81.jpg', ['ninety-three million', 'Registered', '93 million', 100], ['Only about', 'Voted', '25 million', 27, 'gold'], { say: 'Why bother' }),
      ph('site/news/n81.jpg', { say: 'The other', xl: 1, head: '68 million <span class="y">didn’t</span>', credit: 'Photo: Vanguard' }),
    ]),
    nx('⏰', 'Tag that friend', 'Before Thursday', 'gold', [
      foot('clock', 270, 0, 1, { head: '“I’ll go <span class="y">tomorrow</span>”', credit: 'Footage: Mixkit' }),
      foot('hourglass', 300, 120, 1, { say: 'After Thursday', head: 'After Thursday, <span class="y">no tomorrow</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>Daily Trust</b>, 14 Dec 2026: how to collect your PVC as INEC returns to local government offices (14–31 December, except public holidays; in person only; downloadable cards)',
      '<b>Nairametrics</b>, 7 Dec 2026: INEC sets 31 December deadline · 2023 figures: <b>INEC</b>',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Two days. That's all you have left to collect your voter card."],
    ['serious', "Where? Your INEC local government office. When? Wednesday and Thursday, December thirtieth and thirty-first. INEC says collection ends on Thursday."],
    ['calm',    "Go yourself, because nobody can collect it for you. And if you applied for a transfer, an update, or a replacement, check INEC's website. You may be able to download your card."],
    ['serious', "Why bother? In twenty twenty-three, ninety-three million people registered. Only about twenty-five million voted. The other sixty-eight million didn't."],
    ['fired',   "So tag that friend who keeps saying, I'll go tomorrow. After Thursday, there's no tomorrow."],
  ]);

xPush('where-the-money-went', 'Where did the money go?',
  "₦1.34 trillion. That's about ₦13,000 for every registered voter. 💸 It's the size of the problems the Auditor-General flagged across government in the 2024 audit.\n\nImportant: flagged doesn't mean stolen. It means rules weren't followed or records were missing.\n\n🧾 ₦33.75bn in cash transfers: auditors couldn't confirm the right people were paid. The office disputes part of this\n⚖️ Godwin Emefiele and Yahaya Bello are both on trial. Both deny the charges. A charge is not a conviction\n🚙 ₦70bn for lawmakers' SUVs: rated true by Dubawa\n\nWhat would you have spent it on? 👇\n\nSources: Daily Trust, StatePress, allAfrica, Legit, Dubawa. More on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #FollowTheMoney #NaijaPolitics #Accountability",
  [
    nx('', '', '', '', [
      ph('assets/fourp/cbn.jpg', { xl: 1, head: '₦1.34 <span class="y">trillion</span>', credit: 'Photo: Nairametrics' }),
      ph('assets/fourp/naira-dollars.jpg', { say: "That's about", xl: 1, head: '₦13,000 for <span class="y">every voter</span>', pill: 'Every registered voter in Nigeria', credit: 'Photo: Nairametrics' }),
      foot('lagos', 624, 14, .8, { say: 'So where did', xl: 1, head: 'Where did <span class="y">it go?</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
    ]),
    nx('1', 'The government’s own auditor', 'The 2024 audit', '', [
      steps('site/news/n21.jpg', [['payments without', '1', 'Payments without papers'], ['money not handed', '2', 'Money not handed over'], ['irregular contracts', '3', 'Irregular contracts']], { head: 'Problems <span class="y">flagged</span>' }),
      ph('site/news/n21.jpg', { say: "It doesn't mean", head: 'Flagged doesn’t mean <span class="y">stolen</span>', pill: 'But somebody has to explain it', credit: 'Photo: Naija News' }),
    ]),
    nx('2', 'Cash for poor families', '2023 · 3.29 million households', '', [
      ph('assets/fourp/market.jpg', { head: '₦33.75 <span class="y">billion</span>', credit: 'Photo: Nairametrics' }),
      ph('assets/fourp/naira-dollars.jpg', { say: "The auditors couldn't", head: 'Did the right people <span class="y">get it?</span>', pill: 'Auditors couldn’t confirm', credit: 'Photo: Nairametrics' }),
      ph('assets/fourp/market.jpg', { say: 'The office in charge', head: 'The office <span class="y">disputes part</span> of that', credit: 'Photo: Nairametrics', pos: '80% center' }),
    ]),
    nx('3', 'On trial', 'Both deny the charges', '', [
      ph('site/news/n586.jpg', { head: 'Then there are <span class="y">the courts</span>', credit: 'Photo: Daily Trust' }),
      ph('assets/fourp/cbn.jpg', { say: 'Former Central Bank', name: 'Godwin Emefiele', role: 'Former Central Bank governor', head: 'On trial. <span class="y">Denies it</span>', credit: 'Photo: Nairametrics' }),
      ph('site/news/n586.jpg', { say: 'So is former', name: 'Yahaya Bello', role: 'Former Kogi governor', head: 'On trial. <span class="y">Denies it</span>', credit: 'Photo: Daily Trust', pos: '80% center' }),
      ph('site/news/n586.jpg', { say: 'a charge', head: 'A charge is not <span class="y">a conviction</span>', credit: 'Photo: Daily Trust' }),
    ]),
    nx('✓', 'Confirmed', 'Rated true by Dubawa', '', [
      ph('site/news/n21.jpg', { xl: 1, head: '₦70 <span class="y">billion</span>', name: 'For lawmakers’ cars', role: '469 lawmakers', credit: 'Photo: Naija News' }),
      ph('site/news/n21.jpg', { say: 'Fact-checkers rated', xl: 1, head: 'Rated <span class="y">true</span>', pill: 'By the fact-checker Dubawa', credit: 'Photo: Naija News', pos: '20% center' }),
    ]),
    nx('₦', 'Your ₦1 trillion', 'Tell us in the comments', 'gold', [
      foot('lagos', 624, 200, .8, { head: 'What would <span class="y">you spend it on?</span>', pill: 'Schools? Light? Roads? 👇', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
    ]),
    sources([
      '<b>Daily Trust</b>, 2026: Auditor-General’s 2024 report, ₦1.34trn in lapses · <b>StatePress</b>, Sep 2026: ₦33.75bn cash transfers',
      '<b>allAfrica</b> and <b>Naija News</b>, Oct–Dec 2026: Emefiele trial, back in court 11 Jan · <b>Legit</b>, Dec 2026: Bello trial, back 26 Jan · <b>Dubawa</b>, Aug 2024: SUVs',
      '₦1.34trn ÷ 100,679,324 registered voters = about ₦13,300. Photos: credited on screen · Footage: Aduragbemi Akinboye (Pexels)',
    ]),
  ], [
    ['urgent',  "One point three four trillion naira. That's about thirteen thousand naira for every registered voter in Nigeria. So where did it go?"],
    ['serious', "That's the size of the problems the government's own auditor flagged for twenty twenty-four: payments without papers, money not handed over, and irregular contracts. It doesn't mean it was stolen. But somebody has to explain it."],
    ['serious', "Take cash for poor families. Thirty-three point seven five billion naira went out in twenty twenty-three. The auditors couldn't confirm that the right people got it. The office in charge disputes part of that."],
    ['serious', "Then there are the courts. Former Central Bank governor Godwin Emefiele is on trial. So is former Kogi governor Yahaya Bello. Both deny the charges. And remember: a charge is not a conviction."],
    ['serious', "And this one's confirmed. Seventy billion naira was set aside for cars for four hundred and sixty-nine lawmakers. Fact-checkers rated that true."],
    ['fired',   "So if you had one trillion naira, what would you spend it on? Schools, light, roads, hospitals? Tell us in the comments."],
  ]);

xPush('dyk-polling-units', 'Did you know? One minute at every polling unit',
  "Spend one minute at every polling unit in Nigeria and it would take you 4 months. 🤯\n\n🗳️ 177,299 polling units by INEC's count. In November its results website showed 453 fewer. INEC says it added units in Warri after a Supreme Court ruling, and only 193 of the new ones will be used\n👥 About 570 registered voters each, on average\n📟 INEC has cut the load on each BVAS from 1,250 voters to 850\n🧑🏾‍💼 707,384 temporary staff planned for 16 January\n\nBut you can only vote at ONE of them. Find yours: cvr.inecnigeria.org/pu\n\nIs yours a school, a street corner or someone's compound? 👇\n\nSources: Premium Times (29 Nov 2026), Punch (3 Dec), The Star (15 Dec), VON. More on Naija Decides: link in bio. #DidYouKnow #Nigeria2027 #NigeriaDecides2027 #INEC #PollingUnit",
  [
    nx('', '', '', '', [
      ph('site/news/n195.jpg', { xl: 1, head: '1 minute at every <span class="y">polling unit</span>', credit: 'Photo: Punch', pos: '40% center' }),
      foot('clock', 270, 0, 1, { say: 'it would take', xl: 1, head: '= 4 <span class="y">months</span>', credit: 'Footage: Mixkit' }),
    ]),
    nx('1', 'How many are there?', 'It depends who you ask', '', [
      ph('site/news/n161.jpg', { xl: 1, head: '<span class="y">177,299</span>', name: 'INEC’s count', credit: 'Photo: Premium Times' }),
      ph('site/news/n171.jpg', { say: 'In November its results', xl: 1, head: '453 <span class="y">fewer</span>', name: 'Its results website', role: 'In November', credit: 'Photo: Vanguard' }),
      ph('site/news/n278.jpg', { say: 'The observer group', head: 'Yiaga Africa <span class="y">flagged the gap</span>', credit: 'Photo: The Sun' }),
      art('puwarri', 15, 1, { say: 'INEC says it', hl: 'a Supreme Court', bk: 'site/news/n161.jpg', pill: 'INEC’s explanation' }),
      art('puwarri', 15, 2, { say: 'and voting will', hl: 'hundred and ninety-three', bk: 'site/news/n161.jpg', pill: 'INEC’s explanation' }),
    ]),
    nx('2', 'How big is yours?', 'Voters per polling unit', '', [
      ph('site/news/n81.jpg', { xl: 1, head: 'About <span class="y">570</span>', name: 'Voters each, on average', credit: 'Photo: Vanguard' }),
      ph('site/news/n171.jpg', { say: 'So INEC has', head: 'Less load on <span class="y">each BVAS</span>', pill: 'The machine that checks your card', credit: 'Photo: Vanguard' }),
      art('pubvas', 3, 1, { say: 'from twelve hundred', hl: 'to eight hundred', bk: 'site/news/n171.jpg', pill: 'INEC’s chairman' }),
      ph('site/news/n81.jpg', { say: 'More machines should', head: 'Shorter <span class="y">queues?</span>', credit: 'Photo: Vanguard' }),
    ]),
    nx('3', 'It takes an army', 'Temporary staff', '', [
      ph('site/news/n196.jpg', { xl: 1, head: '700,000 <span class="y">staff</span>', pill: 'For 16 January alone', credit: 'Photo: Vanguard' }),
    ]),
    nx('4', 'Only one is yours', 'You can’t vote anywhere else', '', [
      foot('abuja', 438, 5, .7, { head: 'Only one is <span class="y">yours</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
      steps('site/news/n195.jpg', [['Find it', '1', 'Find it', 'cvr.inecnigeria.org/pu'], ['visit it', '2', 'Visit it before the day', '', 1]], { say: 'Find it', head: 'Do this <span class="y">now</span>' }),
    ]),
    nx('💬', 'What’s yours?', 'Tell us in the comments', 'gold', [
      foot('steps', 300, 0, .7, { head: 'School? Street? <span class="y">Compound?</span>', pill: 'Tell us 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>Premium Times</b>, 29 Nov 2026: Yiaga Africa on polling units, 177,299 (INEC) and 176,846 (IReV) · <b>The Star</b>, 15 Dec: INEC on the new units',
      '<b>Voice of Nigeria</b>, 2026: ad hoc staff, 707,384 for the presidential and National Assembly polls · <b>Punch</b>, 3 Dec 2026: 850 voters per BVAS',
      '177,299 minutes = 123 days. 100,679,324 voters ÷ 177,299 = 568. Photos: credited on screen · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "If you spent just one minute at every polling unit in Nigeria, it would take you four months."],
    ['calm',    "INEC counts a hundred and seventy-seven thousand, two hundred and ninety-nine of them. In November, its results website showed four hundred and fifty-three fewer, and the observer group Yiaga Africa flagged the gap. INEC says it added units in Warri because of a Supreme Court ruling, and voting will hold in only a hundred and ninety-three of the new ones."],
    ['calm',    "On average, that's about five hundred and seventy voters each. But some are much bigger. So INEC has cut the load on each BVAS, the machine that checks your card: from twelve hundred and fifty voters to eight hundred and fifty. More machines should mean shorter queues."],
    ['serious', "And it takes an army to run them: about seven hundred thousand temporary staff, for January sixteenth alone."],
    ['serious', "But only one of them is yours, and you can't vote anywhere else. Find it on INEC's website, then visit it before the day."],
    ['fired',   "So what's your polling unit? A school, a street corner, or somebody's compound? Tell us in the comments."],
  ]);

xPush('solutions-food', 'Who would bring food prices down?',
  "What did your Christmas rice cost this year? 🍚 Here's what we found on food in the candidates' plans, in alphabetical order.\n\n🔹 Adebayo (SDP): more irrigation and farm machines, less food lost after harvest\n🔹 Atiku (ADC): storage, rural roads, protected farm zones\n🔹 Makinde (APM): link farms, security, storage and markets, starting with key foods\n🔹 Obi (NDC): single-digit food inflation, storage in every local government\n🔹 Sowore (AAC): direct support for farmers, irrigation, storage\n🔹 Tinubu (APC): a minimum price for farmers, 50% more storage by 2028, a monthly price tracker\n\nAbbas-Bin (ADP) lists food security as a priority. We didn't find a detailed food plan from the other 12 in the reports we checked.\n\nWhich food costs the most where you live? 👇\n\nSources: Premium Times, Punch, NBS. Full plans on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #FoodPrices #NaijaPolitics #CostOfLiving",
  [
    nx('', '', '', '', [
      ph('assets/fourp/market.jpg', { xl: 1, head: 'What did <span class="y">Christmas rice</span> cost?', credit: 'Photo: Nairametrics' }),
      f18({ say: "Here's who says", head: 'Who says they’d <span class="y">fix food prices?</span>' }),
    ]),
    nx('1', 'The problem', 'Food prices in one year', '', [
      art('nbsfood', '15', 1, { hl: 'eighteen percent', bk: 'assets/fourp/market.jpg', head: 'Food: <span class="y">+17.94%</span>', pill: 'Year to November 2026 · NBS' }),
      bars('assets/fourp/naira-dollars.jpg', ["That's a bit", 'Year to October', '19.13%', 100], ['slower than', 'Year to November', '17.94%', 93.8, 'gold']),
      ph('assets/fourp/market.jpg', { say: 'But prices', head: 'Slower. But still <span class="y">going up</span>', credit: 'Photo: Nairametrics', pos: '80% center' }),
    ]),
    nx('2', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n193.jpg', 'Adewole Adebayo', 'SDP', 'Adewole Adebayo', 'Vanguard', [['more irrigation', 'More irrigation'], ['farm machines', 'More farm machines'], ['less food lost', 'Less food lost after harvest']]),
      plan('site/news/n449.jpg', 'Atiku Abubakar', 'ADC', 'Atiku Abubakar', 'Tribune', [['storage', 'Storage'], ['rural roads', 'Rural roads'], ['protected farm', 'Protected farm zones']]),
      plan('site/news/n582.jpg', 'Seyi Makinde', 'APM', 'Seyi Makinde', 'Daily Post', [['link farms', 'Link farms, security, storage and markets'], ['starting with key', 'Key foods first']]),
    ]),
    nx('2', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n464.jpg', 'Peter Obi', 'NDC', 'Peter Obi', 'Daily Post', [['single-digit', 'Single-digit food inflation'], ['storage in every', 'Storage in every local government']]),
      plan('site/news/n581.jpg', 'Omoyele Sowore', 'AAC', 'Omoyele Sowore', 'Premium Times', [['direct support', 'Direct support for farmers'], ['irrigation', 'Irrigation and storage']]),
      plan('site/news/n54.jpg', 'Bola Tinubu', 'APC', 'Bola Tinubu', 'Punch', [['minimum price', 'Minimum price for farmers'], ['fifty percent more', '50% more storage by 2028'], ['monthly price', 'Monthly price tracker']]),
    ]),
    nx('3', 'The other 12', 'In the reports we checked', '', [
      rest(XREST.filter(k => k !== 'adebayo'), { head: 'And the <span class="y">other 12?</span>' }),
      ph('assets/b27/abbas-wide.jpg', { say: 'Aliyu Abbas-Bin', head: 'Food security: <span class="y">a priority</span>', name: 'Aliyu Abbas-Bin', role: 'ADP', h: 860, y: 286, pos: '50% 20%' }),
      rest(XREST.filter(k => k !== 'adebayo'), { say: "But we didn't", head: 'No detailed <span class="y">plan found</span>', pill: 'As of 26 December' }),
    ]),
    nx('?', 'Ask them all', 'Whoever you support', 'gold', [
      steps('assets/fourp/market.jpg', [['reach their farms', '1', 'Can farmers reach their farms safely?'], ['get to market', '2', 'Can food get to market cheaply?'], ['who pays', '3', 'And who pays?', '', 1]]),
    ]),
    nx('💬', 'Your market', 'Tell us in the comments', 'gold', [
      foot('veg', 360, 0, .8, { head: 'What costs <span class="y">too much?</span>', pill: 'Food + price + city 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>Premium Times</b>, Nov–Dec 2026 (Tinubu’s 2027–2031 plan; Atiku; Makinde) · <b>Punch</b>, 8 and 19 Dec 2026 (Obi, Sowore) · <b>Premium Times</b>, Oct 2026: profiles of all 18 · <b>Adebayo’s 2027–2031 manifesto</b> (New Post Africa)',
      '<b>NBS</b>: food inflation 19.13% in October 2026 · <b>Daily Trust</b>, 15 Dec 2026: 17.94% in November',
      'Candidates shown in alphabetical order by surname. Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "What did your Christmas rice cost this year? Here's who says they'd bring food prices down, and how."],
    ['serious', "Food prices rose almost eighteen percent in the year to November. That's a bit slower than in October. But prices are still going up."],
    ['calm',    "In alphabetical order. Adewole Adebayo: more irrigation and farm machines, and less food lost after harvest. Atiku Abubakar: storage, rural roads, and protected farm zones. Seyi Makinde: link farms, security, storage and markets, starting with key foods."],
    ['calm',    "Peter Obi: single-digit food inflation, and storage in every local government. Omoyele Sowore: direct support for farmers, irrigation and storage. Bola Tinubu: a minimum price for farmers, fifty percent more storage by twenty twenty-eight, and a monthly price tracker."],
    ['calm',    "And the other twelve? Aliyu Abbas-Bin lists food security as a priority. But we didn't find a detailed food plan from any of them in the reports we checked."],
    ['serious', "Whoever you support, ask this. Can farmers reach their farms safely? Can food get to market cheaply? And who pays?"],
    ['fired',   "What food costs too much where you live? Tell us the food, the price, and your city."],
  ]);

xPush('pvc-missed', 'Missed the voter card deadline?',
  "Happy New Year! 🎉 Missed the PVC deadline? Read this before you do something you'll regret.\n\n❌ PVC collection ended on 31 December\n📲 Applied for a transfer, an update or a replacement? Check INEC's website: you may be able to download your card\n🚫 Don't borrow, buy or sell a voter card. Under the Electoral Act 2026, that can mean a fine of at least ₦5 million, at least two years in prison, or both\n✅ You can still help: get someone to their polling unit, share real rules (not rumours), and check your unit's result on IReV\n\nGot your card? Comment \"READY\" 👇\n\nSources: Electoral Act 2026 (s.22) via PLAC; Daily Trust, 14 Dec 2026; Punch. More on Naija Decides: link in bio. #PVC #Nigeria2027 #NigeriaDecides2027 #INEC #HappyNewYear",
  [
    nx('', '', '', '', [
      foot('stars', 360, 0, 1, { xl: 1, head: 'Happy <span class="y">New Year!</span>', credit: 'Footage: Mixkit' }),
      ph('assets/b48/pvc.jpg', { say: 'Missed the voter', xl: 1, h: 1200, y: 0, head: 'Missed the <span class="y">PVC deadline?</span>', credit: 'Photo: Punch' }),
      ph('site/news/n136.jpg', { say: "do something you'll", head: 'Watch this <span class="y">first</span>', credit: 'Photo: Daily Post', pos: 'right center' }),
    ]),
    nx('1', 'The hard truth', 'Collection ended 31 December', '', [
      ph('site/news/n161.jpg', { head: 'Collection has <span class="y">ended</span>', credit: 'Photo: Premium Times' }),
      foot('phone', 360, 0, .9, { say: 'One exception', head: 'Transfer, update or <span class="y">replacement?</span>', pill: 'You may be able to download your card', credit: 'Footage: Mixkit' }),
    ]),
    nx('2', 'What not to do', 'Electoral Act 2026, section 22', '', [
      ph('assets/b48/pvc.jpg', { h: 1200, y: 0, head: 'Don’t borrow. <span class="y">Don’t buy</span>', credit: 'Photo: Punch' }),
      ph('site/news/n149.jpg', { say: 'Under the new', head: '₦5 million fine <span class="y">or 2 years in prison</span>', pill: 'At least. Or both', credit: 'Photo: Daily Post' }),
    ]),
    nx('3', 'You still have power', 'Three things to do', '', [
      ph('site/news/n195.jpg', { head: 'You still have <span class="y">power</span>', credit: 'Photo: Punch', pos: '40% center' }),
      steps('site/news/n278.jpg', [['Help an older', '1', 'Help a neighbour', 'Get to their polling unit'], ['Share the real', '2', 'Share rules, not rumours'], ['check your unit', '3', 'Check your result', 'On INEC’s results website, IReV', 1]], { say: 'Help an older', head: 'Do <span class="y">this</span>', pos: '88% center' }),
    ]),
    nx('✓', 'Got your card?', 'Tell us in the comments', 'gold', [
      foot('abuja', 438, 9, .5, { head: 'Comment <span class="y">“Ready”</span>', pill: 'And tag someone who should be 👇', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
    ]),
    sources([
      '<b>Electoral Act 2026</b>, section 22 (buying and selling voters’ cards; unlawful possession), text published by <b>PLAC</b>',
      '<b>Daily Trust</b>, 14 Dec 2026: collection ends 31 December; who can use a downloadable card · <b>Punch</b>, 23 Nov and 4 Dec 2026',
      'Photos: credited on screen · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['hopeful', "Happy New Year! Missed the voter card deadline? Watch this before you do something you'll regret."],
    ['serious', "First, the hard truth. Collection ended on December thirty-first. One exception: if you applied for a transfer, an update, or a replacement, check INEC's website. You may be able to download your card."],
    ['serious', "Now, what not to do. Don't borrow a card, and don't buy one. Under the new Electoral Act, that can cost you at least five million naira, at least two years in prison, or both."],
    ['hopeful', "But you still have power. Help an older neighbour get to their polling unit. Share the real rules, not rumours. And when results go up, check your unit on INEC's results website."],
    ['fired',   "Got your card already? Comment ready, and tag someone who should be."],
  ]);

xPush('pvc-one-more-week', 'Still no voter card? You have one more week',
  "Happy New Year! 🎉 Still no PVC? INEC has given you one more week.\n\n📅 New last day: Thursday 7 January 2027 (it was 31 December)\n🚫 Not on public holidays, so not today, 1 January\n📍 Where: your INEC local government office (Area Council office in the FCT)\n🙋🏾 Who: you, in person. Nobody can collect it for you\n📲 Transferred your registration, or applied in time to replace a lost or damaged card? You may be able to download it until 15 January: cvr.inecnigeria.org, then \"Get Downloadable PVC\"\n🆕 New voter? The download won't work for you. Collect the physical card by 7 January\n\nWho do you know without a card? Tag them 👇\n\nSources: INEC statement of 30 Dec 2026 via Punch and Premium Times. More on Naija Decides: link in bio. #PVC #Nigeria2027 #NigeriaDecides2027 #INEC #HappyNewYear",
  [
    nx('', '', '', '', [
      foot('stars', 360, 0, 1, { xl: 1, head: 'Happy <span class="y">New Year!</span>', credit: 'Footage: Mixkit' }),
      ph('assets/b48/pvc.jpg', { say: 'Still no voter', xl: 1, h: 1200, y: 0, head: 'Still no <span class="y">voter card?</span>', credit: 'Photo: Punch' }),
      ph('site/news/n195.jpg', { say: 'You just got', xl: 1, head: 'You got a <span class="y">second chance</span>', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('1', 'The new deadline', 'It was 31 December', '', [
      art('b31ext', '30 Dec 2026', 1, { hl: 'You now have', bk: 'site/news/n781.jpg', head: 'New last day: <span class="y">Thu 7 Jan</span>' }),
      foot('clock', 270, 0, 1, { say: 'Just not today', head: 'Just <span class="y">not today</span>', pill: 'Closed on public holidays', credit: 'Footage: Mixkit' }),
    ]),
    nx('2', 'Where to go', 'Go yourself', '', [
      ph('site/news/n161.jpg', { head: 'Your INEC <span class="y">local government office</span>', pill: 'In the FCT: your Area Council office', credit: 'Photo: Premium Times' }),
      art('b31ext', '30 Dec 2026', 2, { say: 'Nobody can collect', hl: 'Nobody can collect', bk: 'site/news/n161.jpg', head: 'No proxy. <span class="y">Go yourself</span>' }),
    ]),
    nx('3', 'Can you download it?', 'Only some voters', '', [
      foot('phone', 360, 0, .9, { head: 'Transfer or <span class="y">lost card?</span>', pill: 'You may be able to download it', credit: 'Footage: Mixkit' }),
      art('b31ext', '30 Dec 2026', 3, { say: 'You may be able', hl: 'until January fifteenth', bk: 'site/news/n161.jpg', head: 'Download <span class="y">until 15 Jan</span>', pill: 'cvr.inecnigeria.org' }),
      art('b31ext', '30 Dec 2026', 4, { say: "But if you're", hl: 'You must collect', bk: 'site/news/n781.jpg', head: 'New voter? <span class="y">Collect it</span>' }),
    ]),
    nx('⏰', 'Tag them now', 'Before Thursday 7 January', 'gold', [
      foot('phone2', 294, 0, 1, { head: 'Who do you know <span class="y">without a card?</span>', credit: 'Footage: Mixkit' }),
      foot('hourglass', 300, 0, 1, { say: 'One week', head: 'One week <span class="y">goes fast</span>', pill: 'Last day: Thursday 7 January', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>INEC</b> statement by Mohammed Haruna, 30 Dec 2026, via <b>Punch</b> and <b>Premium Times</b>: collection to 7 January at LGA and Area Council offices, except public holidays; in person only; downloadable cards until 15 January for transfers and replacements, not new voters',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['hopeful', "Happy New Year! Still no voter card? You just got a second chance."],
    ['serious', "INEC has moved the deadline. You now have until Thursday, January seventh, to collect your card. Just not today. The offices close on public holidays."],
    ['calm',    "Go yourself, to your INEC local government office. In Abuja, that's your area council office. Nobody can collect it for you."],
    ['calm',    "Did you transfer your registration, or apply in time to replace a lost card? You may be able to download yours from INEC's website, until January fifteenth. But if you're a new voter, that won't work. You must collect the real card."],
    ['fired',   "So, who do you know without a card? Tag them now. One week goes fast."],
  ]);

xPush('vote-buying', 'How much is your vote worth?',
  "Someone offers you ₦5,000 for your vote. That's ₦3.42 a day for four years. 🤔\n\n⚖️ Buying OR selling a vote: a fine of at least ₦5 million, at least two years in prison, or both. You also can't run for office for at least 10 years (Electoral Act 2026, s.22)\n📵 Your vote is secret. Phones aren't allowed in the voting cubicle, so you can't be asked for photo proof\n📊 In a CAPPA survey of 287 people, 79.4% said vote-buying is common where they live\n\nWhat's your vote worth? 👇 Send this to someone who needs to hear it.\n\nSources: Electoral Act 2026 and INEC Regulations 2026 (via PLAC); The Sun, 30 Nov 2026. More on Naija Decides: link in bio. #VoteNotForSale #Nigeria2027 #NigeriaDecides2027 #INEC #NaijaPolitics",
  [
    nx('', '', '', '', [
      ph('assets/fourp/naira-dollars.jpg', { xl: 1, head: '₦5,000 for <span class="y">your vote?</span>', credit: 'Photo: Nairametrics' }),
      foot('clock', 270, 0, 1, { say: "That's about three", xl: 1, head: '₦3.42 <span class="y">a day</span>', pill: 'For four years', credit: 'Footage: Mixkit' }),
    ]),
    nx('1', 'Buyer and seller', 'Electoral Act 2026, section 22', '', [
      ph('site/news/n149.jpg', { head: 'It could cost <span class="y">both of you</span>', credit: 'Photo: Daily Post' }),
      steps('site/news/n149.jpg', [['five million', '₦', 'At least ₦5 million'], ['two years', 'or', '2 years in prison', 'At least. Or both'], ["can't run", '10', 'Years: no running for office', 'At least', 1]], { say: 'Under the new', head: 'The <span class="y">penalty</span>' }),
    ]),
    nx('2', 'How common is it?', 'CAPPA survey', '', [
      ph('site/news/n195.jpg', { xl: 1, head: 'Almost <span class="y">8 in 10</span>', pill: 'say it’s common where they live', credit: 'Photo: Punch', pos: '40% center' }),
      ph('site/news/n81.jpg', { say: 'Only two hundred', head: 'Only <span class="y">287 people</span> were asked', pill: 'Not the whole country', credit: 'Photo: Vanguard' }),
    ]),
    nx('3', 'What they won’t tell you', 'INEC’s rules', '', [
      ph('site/news/n375.jpg', { xl: 1, head: 'Your vote is <span class="y">secret</span>', credit: 'Photo: Punch' }),
      foot('phone2', 294, 0, .7, { say: 'Phones', head: 'No phones in <span class="y">the voting cubicle</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n375.jpg', { say: 'So nobody can', head: 'Nobody can make you <span class="y">prove it</span>', credit: 'Photo: Punch', pos: '20% center' }),
    ]),
    nx('4', 'If they try it', 'Stay safe', '', [
      steps('site/news/n400.jpg', [['say no', '1', 'Say no, and walk away'], ["Don't argue", '2', 'Don’t argue'], ['Tell the police', '3', 'Tell the police or INEC', '0700-CALL-INEC', 1]], { head: 'If they <span class="y">try</span>', pos: 'left center' }),
    ]),
    nx('💬', 'Four years. One vote', 'Tell us in the comments', 'gold', [
      foot('abuja', 438, 2, .7, { head: 'What’s yours <span class="y">worth?</span>', pill: 'Tell us 👇', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
    ]),
    sources([
      '<b>Electoral Act 2026</b>, section 22, and <b>INEC Regulations 2026</b>, regs 21 and 33 (phones), texts published by <b>PLAC</b>',
      '<b>The Sun</b>, 30 Nov 2026: CAPPA survey, 287 respondents in 29 states and the FCT · <b>Punch</b>, 7 Dec 2026: INEC contact line',
      '₦5,000 ÷ 1,461 days = ₦3.42. Photos: credited on screen · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "Someone offers you five thousand naira for your vote. That's about three naira, forty-two kobo a day, for four years."],
    ['serious', "And it could cost both of you. Under the new Electoral Act, buying or selling a vote means a fine of at least five million naira, at least two years in prison, or both. And you can't run for office for at least ten years."],
    ['serious', "It's a real problem. In one survey, almost eight in ten people said vote-buying is common where they live. Only two hundred and eighty-seven people were asked, so it's not the whole country."],
    ['calm',    "But here's what the buyers won't tell you. Your vote is secret. Phones aren't allowed in the voting cubicle. So nobody can make you prove who you voted for."],
    ['calm',    "If they try it: say no, and walk away. Don't argue. Tell the police, or call INEC."],
    ['fired',   "Four years. One vote. So what's yours worth? Tell us in the comments, and send this to someone who needs to hear it."],
  ]);

const xV = (n, claim, verdict, cls, note, img, credit, sayV, sayN, pos = 'center 25%') => ({ dur: 4, cap: true, cls: 'nb', html: `${nbBg(img)}
      ${nbTop(n, 'Viral claim', credit[1])}
      ${phH(img, credit[0], 460, pos)}
      <div class="nb-head a" data-a="up" data-t=".5" style="font-size:66px">${claim}</div>
      <div style="height:58px"></div><div class="a" data-a="stamp" data-say="${sayV}" style="width:fit-content"><span class="stamp ${cls}" style="white-space:nowrap;font-size:76px;padding:10px 28px">${verdict}</span></div>
      <div class="sub a" data-a="up" data-say="${sayN}" style="font-size:36px;margin-top:44px;color:#fff">${note}</div>` });
const xT = (rows) => `<div class="xt">${rows.map(([k, c, m, p, s]) => `<div class="a" data-a="left" ${s ? `data-say="${s}"` : 'data-t=".2"'}><i style="background-image:url('site/photos/${k}.jpg')"></i><span><b>${c}</b><em>with ${m}</em></span><u>${p}</u></div>`).join('')}</div>`;
const xStep = (n, say, h3, sub = '', gold = 0) => `<div class="check a" data-a="left" data-say="${say}" style="margin:16px 0"><div class="n" ${gold ? 'style="background:var(--gold)"' : ''}>${n}</div><div class="t">${h3}${sub ? `<span>${sub}</span>` : ''}</div></div>`;
const LAW = '<b>INEC Regulations and Guidelines 2026</b> and <b>Electoral Act 2026</b>, texts published by <b>PLAC</b>';

xPush('fact-check', '4 viral claims. Only one is true',
  "4 viral claims about this election. Only ONE is true. How many did you get right? 👀\n\n1️⃣ \"Obi threatened non-Igbo voters\" ❌ False. His Onitsha speech was twisted (FactCheckHub)\n2️⃣ \"Atiku says nobody will pay rent\" ❌ Fake newspaper page (FactCheck Africa)\n3️⃣ \"Tinubu runs Nigeria from France\" ❌ No evidence (FactCheckHub)\n4️⃣ \"The economy grew by over 4%\" ✅ True, for one quarter (NBS via FactCheckHub)\n\nFakes target every side. Check who posted it, when, and whether a fact-checker has looked at it.\n\nTag the person who forwards everything 👇\n\nMore checks on Naija Decides: link in bio. #FactCheck #Nigeria2027 #NigeriaDecides2027 #FakeNews #NaijaPolitics",
  [
    nx('', '', '', '', [
      foot('phone', 360, 0, .9, { xl: 1, head: '4 viral <span class="y">claims</span>', credit: 'Footage: Mixkit' }),
      foot('phone2', 294, 0, .8, { say: 'Only one', xl: 1, head: 'Only 1 <span class="y">is true</span>', pill: 'Can you spot it?', credit: 'Footage: Mixkit' }),
    ]),
    nx('1', 'Claim one', 'About Peter Obi', '', [
      ph('site/news/n541.jpg', { head: '“Obi threatened <span class="y">non-Igbo voters</span>”', name: 'Real or fake?', credit: 'Photo: Punch' }),
      art('fchobi', '8 December 2026', 1, { say: 'False', hl: 'FactCheckHub says', head: '<span class="red">False</span>', bk: 'site/news/n541.jpg' }),
    ]),
    nx('2', 'Claim two', 'About Atiku Abubakar', '', [
      ph('site/news/n314.jpg', { head: '“Nobody will <span class="y">pay rent</span>”', name: 'Real or fake?', credit: 'Photo: Daily Trust', pos: 'center 15%' }),
      art('fcarent', '3 September 2026', 1, { say: 'Fake', hl: 'Fact Check Africa says', head: '<span class="red">Fake</span>', bk: 'site/news/n314.jpg' }),
    ]),
    nx('3', 'Claim three', 'About Bola Tinubu', '', [
      ph('site/news/n43.jpg', { head: '“Tinubu runs Nigeria <span class="y">from France</span>”', name: 'Real or fake?', credit: 'Photo: Naija News', pos: 'center 15%' }),
      art('fchfr', 'July 2026', 1, { say: "There's no evidence", hl: "There's no evidence", head: '<span class="red">No evidence</span>', bk: 'site/news/n43.jpg' }),
    ]),
    nx('4', 'Claim four', 'Said by Bola Tinubu, 1 October', '', [
      ph('site/news/n265.jpg', { head: '“The economy grew by <span class="y">over 4%</span>”', name: 'Real or fake?', credit: 'Photo: Daily Trust', pos: 'center' }),
      art('fchgdp', '2 October 2026', 1, { say: 'True', hl: 'That was one quarter', head: '<span class="y">True</span>, with a catch', bk: 'site/news/n265.jpg' }),
    ]),
    nx('✓', 'Before you share', 'Fakes come for every side', '', [
      steps('site/news/n414.jpg', [['Who posted', '1', 'Who posted it first?'], ['When is it', '2', 'When is it from?'], ['has a fact-checker', '3', 'Has a fact-checker looked?', '', 1]], { head: 'Ask <span class="y">three things</span>' }),
    ]),
    nx('💬', 'Be honest', 'Tell us in the comments', 'gold', [
      foot('phone', 360, 120, .8, { head: 'How many did <span class="y">you get right?</span>', credit: 'Footage: Mixkit' }),
      foot('phone2', 294, 0, .8, { say: 'And tag', head: 'Tag the one who <span class="y">forwards everything</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>FactCheckHub</b>: “No, Peter Obi did not threaten non-Igbo voters in Anambra” (Dec 2026); Tinubu and France (2026); Independence Day economic claims (2 Oct 2026)',
      '<b>FactCheck Africa</b>, Sep 2026: “Did Atiku say no Nigerian will pay house rent?”',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Four viral claims about this election. Only one is true. Can you spot it?"],
    ['calm',    "Claim one. Peter Obi threatened voters from other ethnic groups. False. FactCheckHub says a clip of his Onitsha speech was twisted."],
    ['calm',    "Claim two. Atiku Abubakar said nobody would pay rent if he wins. Fake. Fact Check Africa says the newspaper page was made up, and his team denies the quote."],
    ['calm',    "Claim three. Bola Tinubu lives in France, and runs Nigeria from there. There's no evidence for that, according to FactCheckHub."],
    ['calm',    "Claim four. Tinubu said the economy had grown by over four percent. True, with a catch. That was one quarter, not the whole year."],
    ['serious', "See the pattern? Fakes come for every side. So before you share anything, ask: Who posted it first? When is it from? And has a fact-checker looked at it?"],
    ['fired',   "So how many did you get right? Be honest. And tag the person who forwards everything."],
  ]);

xPush('running-mates', 'Who is your candidate running with?',
  "In 2019, Peter Obi was Atiku's running mate. In 2027, they're rivals. 👀 Here are all 18 candidates and their running mates, A to Z.\n\nWhy it matters: if a president dies, resigns or is removed, the vice president takes over. It happened in 2010.\n\nPause to read each list. Could you name your candidate's running mate before this video? Be honest 👇\n\nSources: INEC final list; Premium Times profiles (Oct 2026). Profiles of all 18 on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #RunningMate #VicePresident #NaijaPolitics",
  [
    nx('', '', '', '', [
      duo2('site/news/n628.jpg', 'site/news/n515.jpg', { head: '2019: <span class="y">same ticket</span>', credit: 'Photos: Premium Times, Daily Post' }),
      duo2('site/news/n541.jpg', 'site/news/n314.jpg', { say: 'Today', head: '2027: <span class="y">rivals</span>', credit: 'Photos: Punch, Daily Trust' }),
      f18({ say: "So who's", head: 'Who’s with <span class="y">whom now?</span>' }),
    ]),
    nx('?', 'Why it matters', 'The vice president is next in line', '', [
      foot('abuja', 438, 1, .7, { head: 'If a president dies, <span class="y">resigns or is removed…</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
      foot('abuja', 438, 200, .7, { say: 'the vice president takes', head: 'The vice president <span class="y">takes over</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
      ph('assets/presidents/jonathan.jpg', { say: 'It happened in', name: 'Goodluck Jonathan', role: 'Took over after Umaru Yar’Adua died', head: 'It happened <span class="y">in 2010</span>', credit: 'Photo: Nairametrics', pos: 'center 4%' }),
    ]),
    nx('A–Z', 'All 18 tickets', 'Group 1 of 3 · pause to read', '', [ tix([["abbas", "Aliyu Abbas-Bin", "Chinazam Ike", "ADP"], ["adebayo", "Adewole Adebayo", "Usman Bugaje", "SDP"], ["adebisi", "Moses Adebisi", "Nafisat Abubakar", "DLA"], ["adenuga", "Sunday Adenuga", "Usman Turaki Mustapha", "BP"], ["agada", "Peter Agada", "Patience Key", "YPP"], ["atiku", "Atiku Abubakar", "Rotimi Amaechi", "ADC"]], {}) ]),
    nx('A–Z', 'All 18 tickets', 'Group 2 of 3 · pause to read', '', [ tix([["duke", "Donald Duke", "Kabiru Rabiu", "PRP"], ["makinde", "Seyi Makinde", "Musa Lawal Daura", "APM"], ["nwanyanwu", "Daniel Nwanyanwu", "Hassan Khalid", "ZLP"], ["obi", "Peter Obi", "Rabiu Kwankwaso", "NDC"], ["nkem", "Nkem Okereke", "Nasir Sulaiman", "NRM"], ["okereke", "Sunday Okereke", "Hajja Bintu Konto", "LP"]], {}) ]),
    nx('A–Z', 'All 18 tickets', 'Group 3 of 3 · pause to read', '', [ tix([["okwori", "Ada Okwori", "Uchenna Chukwuemeka", "NDP"], ["omo-aje", "Rufai Omo-Aje", "Shehu Hussaini", "AA"], ["onor", "Sandy Onor", "Umaru Babangida", "PDP"], ["sowore", "Omoyele Sowore", "Haruna Magashi", "AAC"], ["tinubu", "Bola Tinubu", "Kashim Shettima", "APC"], ["kyusuf", "Kabiru Yusuf", "Peace Ofordile", "APP"]], {}) ]),
    nx('💬', 'Now be honest', 'Tell us in the comments', 'gold', [
      foot('phone2', 294, 0, .7, { head: 'Did you know your <span class="y">candidate’s?</span>', pill: 'Yes or no? 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>INEC</b> final list of presidential candidates and running mates, 2027 · <b>Premium Times</b>, Oct 2026: profiles of all 18',
      '<b>1999 Constitution</b>, section 146: the vice president takes over if the president dies, resigns, or is removed',
      'Candidates in alphabetical order. The ADC’s ticket is still being contested in court. Photos: credited on screen; portraits from campaigns and news outlets · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "In twenty nineteen, Peter Obi was Atiku's running mate. Today, they're rivals. So who's running with whom now?"],
    ['serious', "Here's why it matters. If a president dies, resigns, or is removed, the vice president takes over. It happened in twenty ten, when Goodluck Jonathan took over after Umaru Yar'Adua died."],
    ['calm',    "So here are all eighteen, in alphabetical order. Pause if you need to. In this first group: Atiku's running mate is Rotimi Amaechi, who ran against him in their party's primary."],
    ['calm',    "In the second group: Obi's running mate is Rabiu Kwankwaso, who ran against him in twenty twenty-three. And Seyi Makinde picked Lawal Daura, a former head of the DSS."],
    ['calm',    "And the last group. Bola Tinubu is running with Vice President Kashim Shettima again. Did you spot yours?"],
    ['fired',   "Now be honest. Before this video, did you know your candidate's running mate? Yes or no? Tell us in the comments."],
  ]);

xPush('dyk-big-three', 'Did you know? 3 states, 18.4 million voters',
  "3 states hold almost 1 in 5 of Nigeria's voters. Can you name them before the video does? 🗳️\n\n🥇 Lagos: 7,369,636\n🥈 Kano: 6,426,295\n🥉 Kaduna: 4,576,640\n➕ Total: 18.4 million of 100.7 million\n\nThat's more than the whole South-East (11.6m) or the whole North-East (13.5m).\n\nBut winning them isn't enough: the winner also needs at least a quarter of the votes in two-thirds of the states and Abuja.\n\nWhat's your state, and are you voting? 👇\n\nSource: INEC's final register (15 Dec 2026) via Legit and Within Nigeria. More on Naija Decides: link in bio. #DidYouKnow #Nigeria2027 #NigeriaDecides2027 #Lagos #Kano #Kaduna",
  [
    nx('', '', '', '', [
      foot('lagos', 624, 14, .8, { xl: 1, head: '3 <span class="y">states</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
      ph('site/news/n195.jpg', { say: 'hold almost', xl: 1, head: 'Almost 1 in 5 <span class="y">voters</span>', pill: 'Can you name them?', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('1', 'The big three', 'INEC’s final register', '', [
      bars('assets/fourp/lagos.jpg', ['Lagos', 'Lagos', '7.4 million', 100], ['Kano', 'Kano', '6.4 million', 87], ['And Kaduna', 'Kaduna', '4.6 million', 62]),
      foot('lagos', 624, 300, .8, { say: 'Together', xl: 1, head: '18.4 million <span class="y">together</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
    ]),
    nx('2', 'That’s more than…', 'Registered voters', '', [
      bars('assets/fourp/market.jpg', ['whole of the South-East', 'The big three', '18.4 million', 100, 'gold'], ['whole of the South-East', 'The whole South-East', '11.6 million', 63], ['whole of the North-East', 'The whole North-East', '13.5 million', 73]),
    ]),
    nx('3', 'Here’s the catch', 'How to become president', '', [
      foot('abuja', 438, 5, .6, { head: 'Winning all 3 is <span class="y">not enough</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
      foot('abuja', 438, 220, .6, { say: 'You also need', head: '¼ of the votes in <span class="y">two-thirds of states</span>', pill: 'Abuja counts like a state', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
    ]),
    nx('4', 'Registered isn’t voting', '2023 turnout', '', [
      ph('site/news/n81.jpg', { head: 'Registered isn’t <span class="y">voting</span>', credit: 'Photo: Vanguard' }),
      ph('site/news/n195.jpg', { say: 'In twenty twenty-three', xl: 1, head: 'Only about <span class="y">27%</span>', pill: 'turned out in 2023', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('💬', 'Your turn', 'Tell us in the comments', 'gold', [
      foot('lagos', 624, 6, .8, { head: 'What’s your <span class="y">state?</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
      foot('dawn', 360, 0, .8, { say: 'And are you voting', head: 'Are you voting on <span class="y">16 January?</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>INEC</b> final register, 15 Dec 2026 (100,679,324 voters), by state and zone, via <b>Legit</b> (17 Dec) and <b>Within Nigeria</b> (20 Dec)',
      'Lagos 7,369,636 + Kano 6,426,295 + Kaduna 4,576,640 = 18,372,571, or 18.2%. South-East 11,567,254; North-East 13,477,125 · 2023 turnout: <b>INEC</b>',
      'Photos: credited on screen · Footage: Abuja Drone Boys, Aduragbemi Akinboye (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "Three states hold almost one in five of Nigeria's voters. Can you name them?"],
    ['calm',    "Lagos, with seven point four million. Kano, with six point four million. And Kaduna, with four point six million. Together, that's eighteen point four million voters."],
    ['calm',    "That's more than the whole of the South-East. And more than the whole of the North-East."],
    ['serious', "But here's the catch. Winning all three doesn't make you president. You also need at least a quarter of the votes in two-thirds of the states, and Abuja counts like a state."],
    ['serious', "And being registered isn't the same as voting. In twenty twenty-three, only about twenty-seven percent of registered voters turned out."],
    ['fired',   "So, what's your state? And are you voting on January sixteenth? Tell us in the comments."],
  ]);

xPush('ballot-paper', 'Don’t thumbprint the wrong logo',
  "⚠️ The logo you voted for in 2023 may not be your candidate's logo now.\n\n🔁 Atiku: PDP in 2023, ADC now\n🔁 Obi: Labour in 2023, NDC now\nThe PDP and the Labour Party both have different candidates this time.\n\nOn the day:\n1️⃣ Check the official stamped, signed and dated the back\n2️⃣ One thumbprint, beside one party\n3️⃣ Don't write anything on it\n4️⃣ Made a mistake? Hand it back and ask for another\n5️⃣ Fold it, and drop it in the box yourself\n\nSave this and send it to someone who'll look for the wrong logo 👇\n\nSources: Electoral Act 2026 and INEC Regulations 2026 (via PLAC); INEC final list. More on Naija Decides: link in bio. #HowToVote #Nigeria2027 #NigeriaDecides2027 #INEC #Ballot",
  [
    nx('', '', '', '', [
      ph('site/news/n414.jpg', { xl: 1, head: '<span class="red">Careful!</span>', credit: 'Photo: Punch' }),
      ph('site/news/n414.jpg', { say: 'The logo you', xl: 1, head: 'The logo may <span class="y">have changed</span>', credit: 'Photo: Punch', pos: '20% center' }),
    ]),
    nx('1', 'Then and now', '2023 and 2027', '', [
      ph('site/news/n515.jpg', { name: 'Atiku Abubakar', role: '2023: PDP', head: 'Now <span class="y">ADC</span>', xl: 1, credit: 'Photo: Daily Post' }),
      ph('site/news/n541.jpg', { say: 'Peter Obi was', name: 'Peter Obi', role: '2023: Labour Party', head: 'Now <span class="y">NDC</span>', xl: 1, credit: 'Photo: Punch' }),
      duo2('site/photos/onor.jpg', 'site/photos/okereke.jpg', { say: 'The PDP and Labour', head: 'PDP: Onor. <span class="y">Labour: Okereke</span>', pill: 'New candidates this time' }),
    ]),
    nx('2', 'Find your party', 'All 18 · pause here', '', [ p18({}) ]),
    nx('3', 'Your ballot', 'INEC’s rules', '', [
      steps('site/news/n375.jpg', [['check the back', '1', 'Check the back', 'Stamped, signed, dated'], ['press your thumb', '2', 'One thumb, one party'], ["don't write anything", '3', 'Don’t write on it', 'A mark that identifies you gets it rejected', 1]], { head: 'Do it <span class="y">right</span>' }),
    ]),
    nx('4', 'Made a mistake?', 'Before you drop it in', '', [
      ph('site/news/n580.jpg', { head: 'Don’t put it <span class="y">in the box</span>', credit: 'Photo: Tribune' }),
      ph('site/news/n580.jpg', { say: 'Hand it back', head: 'Hand it back, and <span class="y">ask for another</span>', credit: 'Photo: Tribune', pos: '80% center' }),
      ph('site/news/n195.jpg', { say: 'Then fold it', head: 'Then fold it, and <span class="y">drop it in yourself</span>', credit: 'Photo: Punch', pos: '30% center' }),
    ]),
    nx('💾', 'Save this', 'Then share it', 'gold', [
      foot('phone', 360, 0, .8, { head: 'Send it to <span class="y">one person</span>', pill: 'who might look for the wrong logo', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 21, 29, 30, 34 and 38; Act sections 42, 51 and 63',
      '<b>INEC</b> final list of candidates, 2027, and 2023 presidential result · The ADC’s ticket is still being contested in court; INEC says every party’s logo stays on the ballot (Tribune, Dec 2026)',
      'Photos: credited on screen; portraits from campaigns and news outlets · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Careful! The logo you voted for last time may not be your candidate's logo now."],
    ['serious', "Atiku Abubakar was with the PDP in twenty twenty-three. Now, it's the ADC. Peter Obi was with Labour. Now, it's the NDC. The PDP and Labour both have different candidates this time."],
    ['calm',    "So before you go, find your candidate's party. Here are all eighteen, in alphabetical order. Pause, and find yours."],
    ['calm',    "When you get your ballot paper, check the back. It should be stamped, signed and dated. In the cubicle, press your thumb once, beside one party. And don't write anything on it."],
    ['serious', "Made a mistake? Don't put it in the box. Hand it back, and ask for another one. Then fold it, and drop it in the box yourself."],
    ['fired',   "Save this. Then send it to one person who might look for the wrong logo."],
  ]);

xPush('polling-unit-rules', 'What can you do at your polling unit?',
  "📱 You can take your phone to the polling unit. But there's one place it must never go.\n\n🚫 No phones or cameras in the voting cubicle, and no pictures of other people voting\n✅ You can stay nearby to watch the counting, if you're orderly\n🤝 Need help because of a disability? You choose who helps, but not an election official, a party agent or a security officer\n🪪 Never use someone else's card. You could be arrested\n\nWhich rule surprised you? 👇\n\nSource: INEC Regulations 2026 (via PLAC). Full voting guide on Naija Decides: link in bio. #HowToVote #Nigeria2027 #NigeriaDecides2027 #INEC #PollingUnit",
  [
    nx('', '', '', '', [
      foot('phone', 360, 0, .9, { xl: 1, head: 'Bring your <span class="y">phone</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n195.jpg', { say: "But there's one", xl: 1, head: 'But not <span class="y">in one place</span>', credit: 'Photo: Punch', pos: 'right center' }),
    ]),
    nx('1', 'The voting cubicle', 'INEC’s rules', '', [
      ph('site/news/n195.jpg', { head: 'No phones. <span class="y">No selfies</span>', credit: 'Photo: Punch', pos: 'right center' }),
      foot('phone2', 294, 0, .7, { say: "Don't photograph", head: 'Don’t photograph <span class="y">other voters</span>', credit: 'Footage: Mixkit' }),
    ]),
    nx('2', 'Can you stay?', 'After you vote', '', [
      ph('site/news/n81.jpg', { xl: 1, head: '<span class="y">Yes</span>, you can', credit: 'Photo: Vanguard' }),
      ph('site/news/n171.jpg', { say: "INEC's rules let", head: 'Stay nearby, and <span class="y">watch the counting</span>', pill: 'As long as you’re orderly', credit: 'Photo: Vanguard' }),
    ]),
    nx('3', 'Can someone help you?', 'INEC’s rules', '', [
      ph('site/news/n278.jpg', { head: 'Only if you have <span class="y">a disability</span>', pill: 'You choose the person', credit: 'Photo: The Sun' }),
      steps('site/news/n400.jpg', [['election official', '✕', 'An election official'], ['party agent', '✕', 'A party agent'], ['security officer', '✕', 'A security officer']], { say: 'But not', head: 'But <span class="y">not</span>', pos: 'left center' }),
    ]),
    nx('4', 'Someone else’s card?', 'INEC’s rules', '', [
      ph('assets/b48/pvc.jpg', { h: 1200, y: 0, xl: 1, head: '<span class="red">Never</span>', pill: 'Not even your mum’s', credit: 'Photo: Punch' }),
      ph('site/news/n136.jpg', { say: 'You could be', head: 'You could be <span class="y">arrested</span>', credit: 'Photo: Daily Post', pos: 'right center' }),
    ]),
    nx('💬', 'Honestly', 'Tell us in the comments', 'gold', [
      foot('phone2', 294, 0, .7, { head: 'Which rule <span class="y">surprised you?</span>', credit: 'Footage: Mixkit' }),
      foot('steps', 300, 0, .7, { say: 'and send this', head: 'Send it to a <span class="y">first-time voter</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 21 and 33 (phones), 25 (another person’s card), 27 (help for voters with disabilities), 36 (staying after voting)',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "You can take your phone to your polling unit. But there's one place it must never go."],
    ['serious', "The voting cubicle. No phones, no cameras, no ballot selfies. Don't photograph other people voting, either."],
    ['calm',    "Can you stay after you vote? Yes. INEC's rules let you stay nearby and watch the counting, as long as you're orderly."],
    ['calm',    "Can someone help you vote? Only if you have a disability and need it. You choose the person. But not an election official, a party agent, or a security officer."],
    ['serious', "Can you vote with someone else's card? Never. Not even your mum's. You could be arrested."],
    ['fired',   "So which rule surprised you? Tell us in the comments, and send this to someone voting for the first time."],
  ]);

xPush('priority-voting', 'Who can skip the queue?',
  "Some people don't have to stand in the long queue on election day. 🤰🏾👵🏾♿\n\nINEC's rules give priority to:\n✅ People with disabilities\n✅ Visibly pregnant women\n✅ Breastfeeding mothers\n✅ Older people\n\nTell a polling official as soon as you arrive. If you can't see or mark the ballot yourself, you can choose someone to help you.\n\nNot you? Then make room for them. Send this to your mum, your grandma or a friend who needs it 👇\n\nSource: INEC Regulations 2026 (via PLAC). More on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #DisabilityInclusion #INEC #HowToVote",
  [
    nx('', '', '', '', [
      ph('site/news/n81.jpg', { xl: 1, head: 'Skip <span class="y">the queue</span>', credit: 'Photo: Vanguard' }),
      ph('site/news/n161.jpg', { say: "It's in INEC's", head: 'It’s in <span class="y">INEC’s rules</span>', credit: 'Photo: Premium Times' }),
    ]),
    nx('1', 'Who goes first?', 'INEC’s rules', '', [
      steps('site/news/n81.jpg', [['People with disabilities', '♿', 'People with disabilities'], ['Visibly pregnant', '🤰🏾', 'Visibly pregnant women'], ['Breastfeeding mothers', '🤱🏾', 'Breastfeeding mothers'], ['And older', '👵🏾', 'Older people']], { head: 'Who goes <span class="y">first?</span>' }),
    ]),
    nx('2', 'What to do', 'On election day', '', [
      steps('site/news/n171.jpg', [['Go to an official', '1', 'Go to an official', 'As soon as you arrive'], ['Tell them', '2', 'Say which group', 'Tell them which group you’re in'], ['They should', '3', 'You should go first', '', 1]], { head: 'What to <span class="y">do</span>' }),
    ]),
    nx('3', 'Need help voting?', 'INEC’s rules', '', [
      ph('site/news/n278.jpg', { head: 'Can’t see it, or <span class="y">can’t mark it?</span>', credit: 'Photo: The Sun' }),
      ph('site/news/n195.jpg', { say: 'You can choose', head: 'You choose <span class="y">who helps you</span>', pill: 'Not an official, a party agent or security', credit: 'Photo: Punch', pos: '40% center' }),
      ph('site/news/n375.jpg', { say: 'Ask for', head: 'Braille guide, <span class="y">magnifying glass</span>', pill: 'Where they’re available', credit: 'Photo: Punch' }),
    ]),
    nx('4', 'Not you?', 'Then make room', '', [
      foot('steps', 300, 0, .7, { head: 'Make <span class="y">room</span>', xl: 1, credit: 'Footage: Mixkit' }),
    ]),
    nx('💬', 'Who needs this?', 'Send it to them now', 'gold', [
      foot('phone', 360, 0, .8, { head: 'Mum? Grandma? <span class="y">A friend?</span>', pill: 'Send it to them now', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 19, 21 and 28 (priority), 27 (help, Braille ballot guide and magnifying glass where available); Act section 54',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Skip the queue! On election day, you may not have to wait. It's in INEC's own rules."],
    ['calm',    "Who goes first? People with disabilities. Visibly pregnant women. Breastfeeding mothers. And older people."],
    ['calm',    "Here's what to do. Go to an official as soon as you arrive. Tell them which group you're in. They should give you priority."],
    ['calm',    "Can't see the ballot, or can't mark it yourself? You can choose someone to help you. It can't be an official, a party agent, or a security officer. Ask for a Braille guide or a magnifying glass, where they're available."],
    ['hopeful', "Not you? Then make room for the people who need it."],
    ['fired',   "Who do you know that needs to hear this? Your mum, your grandma, or a friend who uses a wheelchair? Send it to them now."],
  ]);

xPush('how-to-vote', 'How to vote, step by step',
  "How to vote on Saturday 16 January 🗳️ Save this.\n\n1️⃣ Go to YOUR polling unit with your voter card. Voting is from 8:30am to 2:30pm\n2️⃣ An official checks your card, then the BVAS checks your fingerprint, or your face\n3️⃣ Your finger is marked with ink, and you get a stamped, signed ballot paper\n4️⃣ Go into the cubicle alone, without your phone\n5️⃣ One thumbprint, beside one party\n6️⃣ Fold it, and drop it in the box\n\nSend this to a first-time voter 👇\n\nSource: INEC Regulations 2026 (via PLAC). Find your polling unit: cvr.inecnigeria.org/pu. More on Naija Decides: link in bio. #HowToVote #Nigeria2027 #NigeriaDecides2027 #INEC #FirstTimeVoter",
  [
    nx('', '', '', '', [
      ph('site/news/n195.jpg', { xl: 1, head: 'How to <span class="y">vote</span>', credit: 'Photo: Punch', pos: '40% center' }),
      foot('clock', 270, 0, 1, { say: 'Six steps', xl: 1, head: '6 steps. <span class="y">1 minute</span>', credit: 'Footage: Mixkit' }),
    ]),
    nx('1', 'Go to your polling unit', 'With your voter card', '', [
      ph('site/news/n81.jpg', { head: 'Go to <span class="y">your own</span> polling unit', credit: 'Photo: Vanguard' }),
      foot('dawn', 360, 0, .8, { say: 'Voting starts', xl: 1, head: '8:30am – <span class="y">2:30pm</span>', pill: 'In the queue by 2:30? You still vote', credit: 'Footage: Mixkit' }),
    ]),
    nx('2', 'BVAS checks you', 'The voting machine', '', [
      steps('site/news/n171.jpg', [['An official checks', '1', 'Your card'], ['checks your fingerprint', '2', 'Your fingerprint'], ['or your face', '3', 'Or your face'], ['marked with ink', '4', 'Ink on your finger', '', 1]], { head: 'Card, finger <span class="y">or face</span>' }),
    ]),
    nx('3–5', 'Your ballot', 'In the cubicle', '', [
      steps('site/news/n375.jpg', [['You get a ballot', '3', 'Get your ballot paper', 'Stamped and signed on the back'], ['Go into the cubicle', '4', 'Go in alone', 'No phone'], ['One thumbprint', '5', 'One thumbprint', 'Beside one party', 1]], { head: 'One thumb, <span class="y">one party</span>' }),
    ]),
    nx('6', 'Drop it in the box', 'That’s it!', '', [
      ph('site/news/n195.jpg', { head: 'Fold it. <span class="y">Drop it in</span>', credit: 'Photo: Punch', pos: '30% center' }),
      ph('site/news/n81.jpg', { say: 'When voting ends', head: 'Counted out loud, <span class="y">right there</span>', pill: 'You can stay and watch, if you’re orderly', credit: 'Photo: Vanguard', pos: '30% center' }),
    ]),
    nx('💾', 'Save this', 'Then share it', 'gold', [
      foot('phone', 360, 0, .8, { head: 'Send it to a <span class="y">first-timer</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 19–21, 29, 33, 34, 36, 37 and 39',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "How do you actually vote? Six steps, in about a minute. Save this for Saturday."],
    ['calm',    "One. Go to your own polling unit, with your voter card. Voting starts at eight thirty in the morning and ends at two thirty."],
    ['calm',    "Two. An official checks your card. Then the BVAS machine checks your fingerprint, or your face. Then your finger is marked with ink."],
    ['calm',    "Three. You get a ballot paper, stamped and signed on the back. Four. Go into the cubicle alone, without your phone. Five. One thumbprint, beside one party."],
    ['calm',    "Six. Fold it, and drop it in the box. That's it! When voting ends, the votes are counted out loud, right there."],
    ['fired',   "Save this, and send it to someone voting for the first time."],
  ]);

xPush('first-time-voter', '5 things nobody tells first-time voters',
  "Voting for the first time? 5 things nobody tells you 👇\n\n1️⃣ You can only vote where you're registered, not where you live now\n2️⃣ If the machine can't read your finger, it tries your face\n3️⃣ If the machine breaks, voting pauses until it's replaced. No replacement by 2:30pm? It continues the next day\n4️⃣ Spoiled your ballot by accident? Ask for another\n5️⃣ In the queue by 2:30pm? You must be allowed to vote\n\nWhich one did you not know? Tag a first-timer.\n\nSource: INEC Regulations 2026 (via PLAC). Full guide on Naija Decides: link in bio. #FirstTimeVoter #Nigeria2027 #NigeriaDecides2027 #GenZ #HowToVote",
  [
    nx('', '', '', '', [
      foot('steps', 300, 0, .8, { xl: 1, head: 'First-time <span class="y">voter?</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n171.jpg', { say: 'Here are five', xl: 1, head: '5 things <span class="y">nobody tells you</span>', credit: 'Photo: Vanguard' }),
    ]),
    nx('1', 'Where you vote', 'INEC’s rules', '', [
      ph('site/news/n278.jpg', { head: 'Only where you <span class="y">registered</span>', credit: 'Photo: The Sun' }),
      foot('lagos', 624, 30, .8, { say: 'Not where you live', head: 'Not where you <span class="y">live now</span>', pill: 'Check: cvr.inecnigeria.org/pu', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
    ]),
    nx('2–3', 'The machine', 'What BVAS does', '', [
      ph('site/news/n171.jpg', { head: 'Finger not reading? <span class="y">It tries your face</span>', credit: 'Photo: Vanguard' }),
      ph('site/news/n195.jpg', { say: 'Three', head: 'Machine breaks? <span class="y">Don’t leave</span>', pill: 'Voting pauses until it’s replaced', credit: 'Photo: Punch', pos: '40% center' }),
      foot('dawn', 360, 0, .8, { say: "And if that doesn't", head: 'Voting continues <span class="y">the next day</span>', pill: 'If it’s not replaced by 2:30pm', credit: 'Footage: Mixkit' }),
    ]),
    nx('4–5', 'Your vote', 'INEC’s rules', '', [
      ph('site/news/n375.jpg', { head: 'Spoiled your ballot? <span class="y">Ask for another</span>', credit: 'Photo: Punch' }),
      ph('site/news/n81.jpg', { say: 'Five', head: 'In the queue by 2:30? <span class="y">You still vote</span>', pill: 'Even if it takes hours', credit: 'Photo: Vanguard' }),
    ]),
    nx('💬', 'Be honest', 'Tell us in the comments', 'gold', [
      foot('phone2', 294, 0, .7, { head: 'Which one <span class="y">was new?</span>', pill: 'Tag a first-timer 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 19, 21, 22, 24, 26, 30 and 37',
      'Photos: credited on screen · Footage: Aduragbemi Akinboye (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "Voting for the first time? Here are five things nobody tells you."],
    ['calm',    "One. You can only vote where you registered. Not where you live now. So check your polling unit before Saturday."],
    ['calm',    "Two. If the machine can't read your finger, it tries your face. Three. If the machine breaks, don't leave. Voting pauses until it's replaced. And if that doesn't happen by two thirty, voting continues the next day."],
    ['calm',    "Four. Spoiled your ballot by accident? Ask for another one. Five. If you're in the queue by two thirty, you must be allowed to vote, even if it takes hours."],
    ['fired',   "Which one was new to you? Tell us in the comments, and tag a first-time voter."],
  ]);

xPush('solutions-jobs', 'Who has a plan for jobs?',
  "One million jobs. Five million jobs a year. Unemployment down to 4%. 💼 Who's promising what? In alphabetical order 👇\n\n🔹 Adebayo (SDP): unemployment down to 4% in two years, with public works\n🔹 Atiku (ADC): up to 5 million jobs a year, a $10bn fund\n🔹 Makinde (APM): business support tied to jobs you can count, skills\n🔹 Obi (NDC): an industrial park in every state, manufacturing at 15% of the economy\n🔹 Sowore (AAC): ₦500,000 minimum wage, a national jobs programme\n🔹 Tinubu (APC): 1 million export-linked jobs for young people by 2030, a Youth Bank\n\nSome of the other 12 list jobs or production as a priority. We didn't find a detailed plan from them in the reports we checked.\n\nWhat job should the next president create first? 👇\n\nSources: Premium Times, Punch, ThisDay, The Sun. Full plans on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #Jobs #GenZ #NaijaPolitics",
  [
    nx('', '', '', '', [
      ph('assets/fourp/lagos.jpg', { xl: 1, head: '1 million <span class="y">jobs</span>', credit: 'Photo: Nairametrics' }),
      art('tdjobs', '4', 1, { say: 'Five million', hl: 'million jobs a', bk: 'assets/fourp/lagos.jpg', xl: 1, head: '5 million <span class="y">a year</span>' }),
      art('sunjobs', '12 May 2026', 1, { say: 'Unemployment', hl: 'four percent', bk: 'assets/fourp/market.jpg', xl: 1, head: '4% <span class="y">unemployment</span>' }),
      f18({ say: "Who's promising", head: 'But is there <span class="y">a plan?</span>' }),
    ]),
    nx('1', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n338.jpg', 'Adewole Adebayo', 'SDP', 'Adewole Adebayo', 'Daily Post', [['unemployment down', 'Unemployment: 4% in two years'], ['using public works', 'Public works']]),
      plan('site/news/n515.jpg', 'Atiku Abubakar', 'ADC', 'Atiku Abubakar', 'Daily Post', [['up to five', 'Up to 5 million jobs a year'], ['ten billion', 'A $10 billion fund']]),
      plan('site/news/n573.jpg', 'Seyi Makinde', 'APM', 'Seyi Makinde', 'Tribune', [['business support', 'Support tied to jobs you can count'], ['skills training', 'Skills training']]),
    ]),
    nx('1', 'In their plans', 'In alphabetical order', '', [
      plan('site/news/n443.jpg', 'Peter Obi', 'NDC', 'Peter Obi', 'Daily Post', [['an industrial park', 'An industrial park in every state'], ['manufacturing at', 'Manufacturing: 15% of the economy']]),
      plan('site/news/n387.jpg', 'Omoyele Sowore', 'AAC', 'Omoyele Sowore', 'Daily Post', [['five hundred thousand', '₦500,000 minimum wage'], ['national jobs', 'A national jobs programme']]),
      plan('site/news/n659.jpg', 'Bola Tinubu', 'APC', 'Bola Tinubu', 'The Sun', [['one million export', '1 million export-linked jobs for youth by 2030'], ['Youth Bank', 'A Youth Bank']]),
    ]),
    nx('2', 'The other 12', 'In the reports we checked', '', [
      rest(XREST.filter(k => k !== 'adebayo'), { head: 'And the <span class="y">other 12?</span>', pill: 'Some list jobs as a priority' }),
      rest(XREST.filter(k => k !== 'adebayo'), { say: "But we didn't", head: 'No detailed <span class="y">plan found</span>', pill: 'As of 24 December' }),
    ]),
    nx('?', 'Ask them all', 'Whoever you support', 'gold', [
      steps('assets/fourp/market.jpg', [['Which jobs', '1', 'Which jobs?'], ['In which states', '2', 'In which states?'], ['who pays', '3', 'And who pays?', '', 1]]),
    ]),
    nx('💬', 'Your turn', 'Tell us in the comments', 'gold', [
      foot('lagos', 624, 10, .8, { head: 'What do <span class="y">you do?</span>', pill: 'Job + state 👇', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
    ]),
    sources([
      '<b>Premium Times</b>, Oct–Dec 2026 (Tinubu, Makinde; profiles of all 18) · <b>ThisDay</b>, 4 Dec 2026 (Atiku) · <b>Punch</b>, 8 and 19 Dec 2026 (Obi, Sowore) · <b>The Sun</b>, 2026 (Adebayo)',
      'Candidates shown in alphabetical order by surname. These are their promises, not results.',
      'Photos: credited on screen · Footage: Aduragbemi Akinboye (Pexels)',
    ]),
  ], [
    ['urgent',  "One million jobs. Five million jobs a year. Unemployment down to four percent. Who's promising what, and is there a plan?"],
    ['calm',    "In alphabetical order. Adewole Adebayo: unemployment down to four percent in two years, using public works. Atiku Abubakar: up to five million jobs a year, and a ten billion dollar fund. Seyi Makinde: business support tied to jobs you can count, and skills training."],
    ['calm',    "Peter Obi: an industrial park in every state, and manufacturing at fifteen percent of the economy. Omoyele Sowore: a five hundred thousand naira minimum wage, and a national jobs programme. Bola Tinubu: one million export-linked jobs for young people by twenty thirty, and a Youth Bank."],
    ['calm',    "And the other twelve? Some list jobs or production as a priority. But we didn't find a detailed plan from them in the reports we checked."],
    ['serious', "Big numbers need real answers. Which jobs? In which states? And who pays?"],
    ['fired',   "What do you do for work, or what are you looking for? Tell us in the comments, with your state."],
  ]);

xPush('election-day-rules', 'What you wear to vote could cost you ₦500,000',
  "👕 What you wear to vote could cost you ₦500,000.\n\nOn election day, in or within 300 metres of a polling unit, the law bans:\n🚫 Party badges, posters, symbols or clothes with them\n🚫 Campaigning and slogans\n🚫 Weapons\n\nThe penalty: a ₦500,000 fine or 12 months in prison. Snatching or destroying election materials: two years in prison. Voting twice, or as someone else: up to ₦2 million, up to 12 months, or both.\n\n🚗 Travelling? Police usually restrict movement on election day. Check the police notice first.\n\nSo what are you wearing to vote? 👇\n\nSource: Electoral Act 2026, sections 123 and 130 (via PLAC); ThisDay, Feb 2026. More on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #ElectionDay #INEC #HowToVote",
  [
    nx('', '', '', '', [
      ph('site/news/n195.jpg', { xl: 1, head: 'What you <span class="y">wear</span> to vote', credit: 'Photo: Punch', pos: '40% center' }),
      ph('assets/fourp/naira-dollars.jpg', { say: 'could cost you', xl: 1, head: 'could cost you <span class="red">₦500,000</span>', credit: 'Photo: Nairametrics' }),
    ]),
    nx('1', 'Within 300 metres', 'Of a polling unit', '', [
      steps('site/news/n81.jpg', [['No party symbols', '✕', 'No party badges', 'Or symbols, on clothes, caps or flags'], ['No campaigning', '✕', 'No campaigning', 'And no slogans'], ['no weapons', '✕', 'No weapons']], { head: 'The <span class="y">law</span>' }),
    ]),
    nx('2', 'Break those rules', 'Electoral Act 2026, section 130', '', [
      ph('site/news/n89.jpg', { head: '₦500,000 fine <span class="y">or 12 months in prison</span>', credit: 'Photo: The Sun' }),
    ]),
    nx('3', 'It gets worse', 'Electoral Act 2026, section 123', '', [
      ph('site/news/n136.jpg', { head: 'Snatch materials? <span class="y">2 years in prison</span>', credit: 'Photo: Daily Post', pos: 'right center' }),
      ph('site/news/n149.jpg', { say: 'Vote twice', head: 'Vote twice? Up to <span class="y">₦2 million</span>', pill: 'Or up to 12 months in prison, or both', credit: 'Photo: Daily Post' }),
    ]),
    nx('4', 'Planning to drive?', 'Check first', '', [
      ph('site/news/n400.jpg', { head: 'Police usually <span class="y">restrict movement</span>', pill: 'With some exceptions', credit: 'Photo: Punch', pos: 'left center' }),
      foot('abuja', 438, 3, .7, { say: 'Check the police', head: 'Check the <span class="y">police notice</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
    ]),
    nx('💬', 'Fashion question', 'Tell us in the comments', 'gold', [
      foot('steps', 300, 0, .7, { head: 'What are you <span class="y">wearing?</span>', pill: 'Plain clothes only 😄', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>Electoral Act 2026</b>, sections 123 and 130, text published by <b>PLAC</b>',
      '<b>ThisDay</b>, 19 Feb 2026: police restriction on movement for the FCT council polls',
      'Photos: credited on screen · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['urgent',  "What you wear to vote on Saturday could cost you five hundred thousand naira."],
    ['serious', "Here's the law. In or near a polling unit, within three hundred metres. No party symbols or badges. No campaigning, and no slogans. And no weapons."],
    ['serious', "Break those rules, and it's a fine of five hundred thousand naira, or twelve months in prison."],
    ['serious', "It gets worse. Snatch or destroy election materials: two years in prison. Vote twice, or as someone else: up to two million naira, up to twelve months in prison, or both."],
    ['calm',    "Planning to drive? Police usually restrict movement on election day, with some exceptions. Check the police notice before you travel."],
    ['hopeful', "So, what are you wearing to vote? Keep it plain clothes. Tell us in the comments."],
  ]);

xPush('countdown', '2 days to go',
  "⏳ 2 days to go. On Saturday 16 January, Nigeria chooses its next president. Are you ready?\n\n🗳️ 100,679,324 registered voters\n🧑🏾‍💼 18 candidates\n📍 177,299 polling units\n\nIn 2023, only about 27% of registered voters turned out. That's roughly 1 in 4.\n\nTonight, check three things: your voter card, your polling unit, and how you'll get there.\n\nVoting on Saturday? Drop your state 👇\n\nSources: INEC; Yiaga Africa via Premium Times. Compare all 18 on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #Vote #INEC #NaijaDecides",
  [
    nx('', '', '', '', [
      foot('timer', 330, 0, 1, { xl: 1, head: '<span class="y">2 days</span> to go', credit: 'Footage: Mixkit' }),
      ph('assets/fourp/lagos.jpg', { say: 'On Saturday', xl: 1, head: 'Are you <span class="y">ready?</span>', credit: 'Photo: Nairametrics' }),
    ]),
    nx('1', 'By the numbers', 'INEC', '', [
      ph('site/news/n81.jpg', { xl: 1, head: '100.7 <span class="y">million voters</span>', pill: 'Registered', credit: 'Photo: Vanguard' }),
      f18({ say: 'Eighteen candidates', xl: 1, head: '18 <span class="y">candidates</span>' }),
      ph('site/news/n195.jpg', { say: 'And about', xl: 1, head: '177,299 <span class="y">polling units</span>', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('2', 'Last time', '2023 turnout', '', [
      ph('site/news/n195.jpg', { xl: 1, head: 'Only about <span class="y">1 in 4</span>', pill: '26.7% of registered voters', credit: 'Photo: Punch', pos: 'right center' }),
      ph('site/news/n81.jpg', { say: 'What would happen', xl: 1, head: 'What if it was <span class="y">1 in 2?</span>', credit: 'Photo: Vanguard' }),
    ]),
    nx('3', 'Check tonight', 'Three things', '', [
      steps('site/news/n171.jpg', [['Your voter card', '1', 'Your voter card'], ['Your polling unit', '2', 'Your polling unit', 'cvr.inecnigeria.org/pu'], ["how you'll get", '3', 'How you’ll get there', '', 1]], { head: 'Check <span class="y">tonight</span>' }),
    ]),
    nx('4', 'Know all 18', 'On the ballot', '', [
      f18({ head: 'Not just <span class="y">the loudest</span>', pill: 'naijadecides.vercel.app' }),
    ]),
    nx('💬', 'Saturday, 8:30am', 'Tell us in the comments', 'gold', [
      foot('dawn', 360, 0, .8, { head: 'Voting? <span class="y">Say it</span>', pill: 'Drop your state 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>INEC</b> final register (15 Dec 2026), final list of candidates, and 2023 turnout · <b>Premium Times</b>, 29 Nov 2026: 177,299 polling units (INEC)',
      LAW + ': voting starts at 8:30am',
      'Photos: credited on screen; portraits from campaigns and news outlets · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Two days. On Saturday, Nigeria chooses its next president. Are you ready?"],
    ['serious', "One hundred point seven million registered voters. Eighteen candidates. And about a hundred and seventy-seven thousand polling units."],
    ['serious', "Last time, only about one in four registered voters turned out. What would happen if it was one in two?"],
    ['calm',    "So check three things tonight. Your voter card. Your polling unit. And how you'll get there."],
    ['calm',    "And know who's on the ballot. All eighteen, not just the loudest."],
    ['fired',   "Saturday. Eight thirty in the morning. If you're voting, tell us your state in the comments."],
  ]);

xPush('report-it', 'See something wrong tomorrow? Do this',
  "👀 See something wrong at your polling unit tomorrow? Save this.\n\n1️⃣ Stay safe. Don't confront anyone\n2️⃣ Note what happened, the time, and your polling unit\n3️⃣ Tell the presiding officer or the police officer at the unit\n4️⃣ Call INEC: 0700-CALL-INEC (0700-2255-4632) or short code 4632\n5️⃣ In danger? Dial 112, the national emergency number\n\n📵 No filming in the voting cubicle, and don't photograph people voting.\n❌ Don't post rumours. Publishing a result you know is false can mean four years in prison.\n\nSend this to your family group chat tonight 👇\n\nSources: Punch (7 Dec 2026), State House, Electoral Act 2026 and INEC Regulations 2026 (via PLAC). More on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #ElectionDay #INEC #StaySafe",
  [
    nx('', '', '', '', [
      ph('site/news/n196.jpg', { xl: 1, head: 'See something <span class="red">wrong?</span>', credit: 'Photo: Vanguard' }),
      ph('site/news/n81.jpg', { say: 'stay safe', xl: 1, head: 'First: <span class="y">stay safe</span>', credit: 'Photo: Vanguard' }),
    ]),
    nx('1', 'Write it down', 'Don’t confront anyone', '', [
      steps('site/news/n81.jpg', [['What happened', '1', 'What happened'], ['What time', '2', 'What time'], ['which polling unit', '3', 'Which polling unit']], { head: 'Step back. <span class="y">Write it down</span>' }),
    ]),
    nx('2', 'Tell someone', 'Who can act', '', [
      ph('site/news/n400.jpg', { head: 'The presiding officer, <span class="y">or the police</span>', credit: 'Photo: Punch', pos: 'left center' }),
      ph('site/news/n161.jpg', { say: "INEC's line", xl: 1, head: '0700-<span class="y">CALL-INEC</span>', pill: '0700-2255-4632 · short code 4632', credit: 'Photo: Premium Times' }),
      foot('phone2', 294, 0, .7, { say: 'In danger', xl: 1, head: 'In danger? <span class="red">Dial 112</span>', credit: 'Footage: Mixkit' }),
    ]),
    nx('3', 'Can you film?', 'INEC’s rules', '', [
      ph('site/news/n195.jpg', { head: 'Not in the <span class="y">cubicle</span>', credit: 'Photo: Punch', pos: 'right center' }),
      foot('phone', 360, 0, .8, { say: 'Never film someone', head: 'Never film <span class="y">someone voting</span>', pill: 'Or if it puts you at risk', credit: 'Footage: Mixkit' }),
    ]),
    nx('4', 'Facts, not rumours', 'Electoral Act 2026, section 124', '', [
      foot('phone', 360, 100, .8, { head: 'Don’t post <span class="y">rumours</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n149.jpg', { say: 'Publishing a result', head: 'False result? <span class="y">4 years in prison</span>', pill: 'If you know it’s false', credit: 'Photo: Daily Post' }),
    ]),
    nx('💾', 'Save this now', 'Before tomorrow', 'gold', [
      foot('phone2', 294, 0, .7, { head: 'Send it to the <span class="y">family group</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      '<b>Punch</b>, 7 Dec 2026: INEC contact line and short code · <b>State House</b>, Apr 2026: 112 approved as the national emergency number (centres don’t yet cover every state)',
      LAW + ': reg 33; Act section 124(4)',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "If you see something wrong at your polling unit tomorrow, here's the first rule: stay safe."],
    ['calm',    "Don't confront anyone. Step back, and write it down. What happened. What time. And which polling unit."],
    ['calm',    "Then tell someone who can act. At the unit, that's the presiding officer, or the police. INEC's line is oh seven hundred, call INEC. In danger? Dial one, one, two."],
    ['serious', "Can you film it? You can have your phone at the unit, but not in the cubicle. Never film someone voting. And never film if it puts you at risk."],
    ['serious', "And don't post rumours. Publishing a result you know is false can mean four years in prison."],
    ['fired',   "Save this now, and send it to your family group chat, before tomorrow."],
  ]);

xPush('election-eve', 'It’s tomorrow. Do these 5 things tonight',
  "🌙 It's tomorrow. 5 things to do before you sleep:\n\n1️⃣ Put your voter card where you can see it\n2️⃣ Find your polling unit: cvr.inecnigeria.org/pu\n3️⃣ Lay out plain clothes: no party badges or symbols\n4️⃣ Pack water, a snack and something for the sun\n5️⃣ Set your alarm. Voting is from 8:30am to 2:30pm\n\n⚠️ Late-night message saying the election has moved? Check INEC's official pages before you believe it or share it.\n\nWhat time are you going? 👇\n\nSources: INEC Regulations 2026 and Electoral Act 2026 (via PLAC). More on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #ElectionEve #INEC #Vote",
  [
    nx('', '', '', '', [
      foot('stars', 360, 0, 1, { xl: 1, head: 'It’s <span class="y">tomorrow</span>', credit: 'Footage: Mixkit' }),
      foot('candle', 360, 0, .8, { say: 'Do these five', xl: 1, head: '5 things to do <span class="y">tonight</span>', credit: 'Footage: Mixkit' }),
    ]),
    nx('1–2', 'Card and polling unit', 'Tonight', '', [
      ph('assets/b48/pvc.jpg', { h: 1200, y: 0, head: 'Put your card <span class="y">where you can see it</span>', credit: 'Photo: Punch' }),
      ph('site/news/n195.jpg', { say: 'Two', head: 'Find your <span class="y">polling unit</span>', pill: 'cvr.inecnigeria.org/pu', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('3–4', 'What to wear and pack', 'Tonight', '', [
      foot('steps', 300, 0, .7, { head: 'Plain clothes. <span class="y">No party badges</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n81.jpg', { say: 'Four', head: 'Water, a snack, <span class="y">and a hat</span>', pill: 'You may be there a while', credit: 'Photo: Vanguard' }),
    ]),
    nx('5', 'Set your alarm', 'Voting hours', '', [
      foot('alarm', 294, 0, .8, { head: 'Set your <span class="y">alarm</span>', credit: 'Footage: Mixkit' }),
      foot('dawn', 360, 0, .8, { say: 'Voting starts', xl: 1, head: '8:30am – <span class="y">2:30pm</span>', pill: 'In the queue by 2:30? You still vote', credit: 'Footage: Mixkit' }),
    ]),
    nx('!', '“It’s been moved!”', 'Late-night messages', '', [
      foot('phone', 360, 0, .8, { head: 'Got a late-night <span class="y">message?</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n161.jpg', { say: "Don't share", head: 'Check INEC’s <span class="y">official pages first</span>', credit: 'Photo: Premium Times' }),
    ]),
    nx('⏰', 'Tomorrow', 'Tell us in the comments', 'gold', [
      foot('dawn', 360, 120, .8, { head: 'What time are <span class="y">you going?</span>', pill: 'And wake up one friend 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 19 and 37 (voting hours); Act section 130 (party symbols)',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "It's tomorrow! Do these five things before you sleep tonight."],
    ['calm',    "One. Put your voter card where you can see it. Two. Find your polling unit on INEC's website, and work out how to get there."],
    ['calm',    "Three. Lay out plain clothes. No party badges or symbols. Four. Pack water, a snack, and something for the sun."],
    ['calm',    "Five. Set your alarm. Voting starts at eight thirty in the morning, and ends at two thirty."],
    ['serious', "And if you get a late-night message saying the election has been moved? Don't share it. Check INEC's official pages first."],
    ['fired',   "So, what time are you going? Tell us in the comments, and wake up one friend."],
  ]);

xPush('election-day', 'Good morning, Nigeria. Today, you choose',
  "🇳🇬 Good morning, Nigeria. Today, you choose.\n\n🕣 Voting: 8:30am to 2:30pm\n📍 At your own polling unit, with your voter card\n👆🏾 One thumbprint, beside one party. Fold it, drop it in the box\n⏳ In the queue by 2:30pm? They must let you vote\n📵 No phone in the cubicle. No party badges. Stay calm\n\nVoted? Show us your inked finger, never your ballot 👇\n\nSource: INEC Regulations 2026 and Electoral Act 2026 (via PLAC). Follow the day on Naija Decides: link in bio. #NigeriaDecides2027 #Nigeria2027 #ElectionDay #INEC #IVoted",
  [
    nx('', '', '', '', [
      foot('dawn', 360, 0, .8, { xl: 1, head: 'Good morning, <span class="y">Nigeria</span>', credit: 'Footage: Mixkit' }),
      ph('assets/fourp/lagos.jpg', { say: 'Today', xl: 1, head: 'Today, <span class="y">you choose</span>', credit: 'Photo: Nairametrics' }),
    ]),
    nx('1', 'Voting hours', 'Saturday 16 January', '', [
      ph('site/news/n195.jpg', { xl: 1, head: '8:30am – <span class="y">2:30pm</span>', credit: 'Photo: Punch', pos: '40% center' }),
      ph('assets/b48/pvc.jpg', { say: 'Go to your own', h: 1200, y: 0, head: 'Your own unit, <span class="y">your own card</span>', credit: 'Photo: Punch' }),
    ]),
    nx('2', 'Your ballot', 'In the cubicle', '', [
      steps('site/news/n375.jpg', [['One thumbprint', '1', 'One thumbprint', 'Beside one party'], ['Fold it', '2', 'Fold it'], ['Drop it', '3', 'Drop it in the box', '', 1]], { head: 'One thumb, <span class="y">one party</span>' }),
    ]),
    nx('3', 'Still in the queue at 2:30?', 'INEC’s rules', '', [
      ph('site/news/n81.jpg', { xl: 1, head: '<span class="y">Stay</span>', pill: 'They must let you vote', credit: 'Photo: Vanguard' }),
    ]),
    nx('4', 'Keep it calm', 'At your polling unit', '', [
      steps('site/news/n195.jpg', [['No phone', '✕', 'No phone in the cubicle'], ['No party', '✕', 'No party badges'], ['no fighting', '✕', 'No fighting', 'No election is worth a life', 1]], { head: 'Keep it <span class="y">calm</span>', pos: 'right center' }),
    ]),
    nx('☝🏾', 'Voted?', 'Tell us in the comments', 'gold', [
      foot('abuja', 438, 6, .7, { head: 'Show us your <span class="y">inked finger</span>', pill: 'Never your ballot 👇', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
    ]),
    sources([
      LAW + ': regs 19–21, 29, 33, 34 and 37; Act section 130',
      'Photos: credited on screen · Footage: Abuja Drone Boys (Pexels) · Mixkit',
    ]),
  ], [
    ['hopeful', "Good morning, Nigeria! Today, you choose."],
    ['serious', "Voting starts at eight thirty, and ends at two thirty. Go to your own polling unit, with your own voter card."],
    ['calm',    "One thumbprint, beside one party. Fold it. Drop it in the box."],
    ['serious', "Still in the queue at two thirty? Stay. If you got there in time, they must let you vote."],
    ['calm',    "No phone in the cubicle. No party badges. And no fighting. No election is worth a life."],
    ['fired',   "Voted? Show us your inked finger. Never your ballot. And tag someone who hasn't gone yet."],
  ]);

xPush('still-in-queue', 'Still in the queue? Don’t go home',
  "⏳ Still in the queue? DON'T GO HOME.\n\n✅ If you join the queue by 2:30pm, INEC's rules say you must be allowed to vote\n👮🏾 At 2:30pm, a security officer stands behind the last person in line\n📟 BVAS broken? Voting pauses until it's replaced. Not replaced by 2:30pm? It continues the next day\n♿ Pregnant, breastfeeding, older or living with a disability? Tell an official: you get priority\n\nHow long is your queue? 👇 Share this with someone about to give up.\n\nSource: INEC Regulations 2026 (via PLAC). Naija Decides: link in bio. #NigeriaDecides2027 #Nigeria2027 #ElectionDay #INEC #StayInTheQueue",
  [
    nx('', '', '', '', [
      ph('site/news/n81.jpg', { xl: 1, head: 'Still in the <span class="y">queue?</span>', credit: 'Photo: Vanguard' }),
      ph('site/news/n195.jpg', { say: "Don't go home", xl: 1, head: 'Don’t <span class="red">go home!</span>', credit: 'Photo: Punch', pos: '40% center' }),
    ]),
    nx('1', 'INEC’s rule', 'The queue at 2:30pm', '', [
      foot('clock', 270, 0, .8, { head: 'In the queue by <span class="y">2:30pm?</span>', credit: 'Footage: Mixkit' }),
      ph('site/news/n81.jpg', { say: 'you must be allowed', xl: 1, head: 'You <span class="y">vote</span>', pill: 'However long it takes', credit: 'Photo: Vanguard', pos: '30% center' }),
    ]),
    nx('2', 'At 2:30pm', 'What happens', '', [
      ph('site/news/n400.jpg', { head: 'An officer stands behind <span class="y">the last person</span>', credit: 'Photo: Punch', pos: 'left center' }),
      ph('site/news/n195.jpg', { say: 'Everyone in front', head: 'Everyone in front <span class="y">still votes</span>', credit: 'Photo: Punch', pos: 'right center' }),
    ]),
    nx('3', 'Machine broken?', 'INEC’s rules', '', [
      ph('site/news/n171.jpg', { head: 'Voting <span class="y">pauses</span>', pill: 'Until it’s replaced', credit: 'Photo: Vanguard' }),
      foot('dawn', 360, 0, .8, { say: "If that doesn't", head: 'Voting continues <span class="y">the next day</span>', pill: 'If it’s not replaced by 2:30pm', credit: 'Footage: Mixkit' }),
    ]),
    nx('4', 'Go to the front', 'Tell an official', '', [
      steps('site/news/n81.jpg', [['Pregnant', '🤰🏾', 'Pregnant'], ['Breastfeeding', '🤱🏾', 'Breastfeeding'], ['Older', '👵🏾', 'Older'], ['living with a', '♿', 'Living with a disability']], { head: 'Go to the <span class="y">front</span>' }),
    ]),
    nx('💬', 'Right now', 'Tell us in the comments', 'gold', [
      foot('clock', 270, 100, .7, { head: 'How long is <span class="y">your queue?</span>', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 19 and 37 (queue at 2:30pm), 26 (BVAS failure), 28 (priority)',
      'Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Still in the queue? Don't go home!"],
    ['serious', "INEC's rule is clear. If you've joined the queue by two thirty, you must be allowed to vote, however long it takes."],
    ['calm',    "At two thirty, a security officer stands behind the last person in line. Everyone in front of them still votes."],
    ['calm',    "Machine broken? Voting pauses until it's replaced. If that doesn't happen by two thirty, voting continues the next day."],
    ['calm',    "Pregnant? Breastfeeding? Older, or living with a disability? You can go to the front. Tell an official."],
    ['fired',   "So stay in line, drink some water, and send this to someone who's about to give up. How long is your queue? Tell us."],
  ]);

xPush('results-night', 'Don’t share that result yet',
  "🚨 Someone will send you \"the result\" tonight. Read this before you share it.\n\n✅ Only INEC can declare the winner\n📄 You can check your own polling unit: the result is pasted there and goes on IReV, INEC's results website\n⏱️ Early numbers can mislead. In 2023 it took four days\n🗺️ The winner needs the most votes AND at least a quarter of the votes in two-thirds of the states and Abuja\n⚖️ Publishing a result you know is false can mean four years in prison\n\nIs your polling unit's result up yet? 👇\n\nSources: Electoral Act 2026 and INEC Regulations 2026 (via PLAC); INEC. Naija Decides: link in bio. #NigeriaDecides2027 #Nigeria2027 #ElectionResults #IReV #INEC",
  [
    nx('', '', '', '', [
      chat('🚨 FINAL RESULT!!! IT’S OVER!! Share before they delete 🔥🔥', '20:12', { xl: 1, head: 'Got this <span class="y">tonight?</span>' }),
      foot('phone', 360, 0, .8, { say: "Don't share", xl: 1, head: '<span class="red">Don’t</span> share it', credit: 'Footage: Mixkit' }),
    ]),
    nx('1', 'Who declares the winner?', 'Electoral Act 2026', '', [
      ph('site/news/n161.jpg', { xl: 1, head: 'Only <span class="y">INEC</span>', credit: 'Photo: Premium Times' }),
      steps('site/news/n161.jpg', [['Not a party', '✕', 'Not a party'], ['Not a blogger', '✕', 'Not a blogger'], ["not your uncle's", '✕', 'Not your uncle’s group']], { say: 'Not a party', head: 'Only <span class="y">INEC</span>' }),
    ]),
    nx('2', 'What you can check', 'Your own polling unit', '', [
      ph('site/news/n278.jpg', { head: 'Check your own <span class="y">polling unit</span>', credit: 'Photo: The Sun' }),
      ph('site/news/n278.jpg', { say: 'The result is pasted', head: 'Pasted <span class="y">at the unit</span>', credit: 'Photo: The Sun', pos: '88% center' }),
      foot('phone2', 294, 0, .7, { say: 'and a copy goes', head: 'And on <span class="y">IReV</span>', pill: 'INEC’s results website', credit: 'Footage: Mixkit' }),
    ]),
    nx('3', 'Early numbers can mislead', '2023', '', [
      ph('site/news/n195.jpg', { head: 'Some places count <span class="y">faster</span>', credit: 'Photo: Punch', pos: '40% center' }),
      foot('stars', 360, 0, 1, { say: 'In twenty twenty-three', xl: 1, head: 'It took <span class="y">4 days</span>', pill: 'to name a winner in 2023', credit: 'Footage: Mixkit' }),
    ]),
    nx('4', 'Two rules to win', 'The Constitution, section 134', '', [
      steps('site/news/n21.jpg', [['the most votes', '1', 'The most votes'], ['at least a quarter', '2', 'At least ¼ of the votes', 'In two-thirds of the states and Abuja', 1]], { head: 'Two <span class="y">rules</span>' }),
      ph('site/news/n21.jpg', { say: 'If nobody does', head: 'Nobody does both? <span class="y">A second round</span>', credit: 'Photo: Naija News' }),
    ]),
    nx('💬', 'Check it yourself', 'Tell us in the comments', 'gold', [
      ph('site/news/n149.jpg', { head: 'Fake result? <span class="y">4 years in prison</span>', pill: 'If you know it’s false', credit: 'Photo: Daily Post' }),
      foot('stars', 360, 120, 1, { say: 'Is your polling', head: 'Is your unit <span class="y">on IReV yet?</span>', pill: 'Tell us 👇', credit: 'Footage: Mixkit' }),
    ]),
    sources([
      LAW + ': regs 39–41; Act sections 60, 65 and 124(4) (false results)',
      '<b>1999 Constitution</b>, section 134 (two rules, and the run-off) · <b>INEC</b>: voting on 25 Feb 2023, winner declared 1 Mar 2023',
      'The WhatsApp message is an example we made, not a real one. Photos: credited on screen · Footage: Mixkit',
    ]),
  ], [
    ['urgent',  "Someone will send you the result tonight. Don't share it. Not yet."],
    ['serious', "Only INEC can declare the winner. Not a party. Not a blogger. And not your uncle's WhatsApp group."],
    ['calm',    "But you can check your own polling unit. The result is pasted at the unit, and a copy goes on I-Rev, INEC's results website."],
    ['calm',    "Early numbers can mislead, because some places count faster than others. In twenty twenty-three, it took four days to name a winner."],
    ['serious', "And remember the two rules. The winner needs the most votes. And at least a quarter of the votes in two-thirds of the states and Abuja. If nobody does both, there's a second round."],
    ['fired',   "Publishing a result you know is false can mean four years in prison. So wait for INEC. Is your polling unit's result up yet? Tell us."],
  ]);
/* ---------------- Naija Decides Rank, all 18 (26 Dec, 19:00 WAT), full-screen green look. Data: rank snapshot of 25 Dec 00:18 UTC vs 18 Dec 01:00 UTC (last rank video). Not a poll, not a forecast. ---------------- */
const RK26 = { // photo: [place, name, party, points, places moved since 18 Dec]
  obi: [1, 'Peter Obi', 'NDC', 460.2, 0], tinubu: [2, 'Bola Tinubu', 'APC', 402.8, 0], atiku: [3, 'Atiku Abubakar', 'ADC', 378.4, 0],
  makinde: [4, 'Seyi Makinde', 'APM', 36.7, 0], onor: [5, 'Sandy Onor', 'PDP', 9.0, 0], duke: [6, 'Donald Duke', 'PRP', 6.4, 2],
  sowore: [7, 'Omoyele Sowore', 'AAC', 5.8, 0], adebayo: [8, 'Adewole Adebayo', 'SDP', 3.4, -2], abbas: [9, 'Aliyu Abbas-Bin', 'ADP', 0.9, 1],
  'omo-aje': [10, 'Rufai Omo-Aje', 'AA', 0.7, -1], agada: [11, 'Peter Agada', 'YPP', 0.6, 0], nwanyanwu: [12, 'Daniel Nwanyanwu', 'ZLP', 0.6, 0],
  okwori: [13, 'Ada Okwori', 'NDP', 0.3, 1], okereke: [14, 'Sunday Okereke', 'LP', 0.1, -1], kyusuf: [15, 'Kabiru Yusuf', 'APP', 0.1, 1],
  adenuga: [16, 'Sunday Adenuga', 'BP', 0.1, 1], nkem: [17, 'Nkem Okereke', 'NRM', 0.1, -2], adebisi: [18, 'Moses Adebisi', 'DLA', 0.0, 0] };
const rkMv = m => m > 0 ? `<i class="up">▲${m}</i>` : m < 0 ? `<i class="dn">▼${-m}</i>` : '<i class="eq">–</i>';
// rkRows() five full-width rows, one per name spoken · rkTop() one of the top three, full screen · rkSrc() who each source puts first
const rkRows = (list, o = {}, R = RK26) => nxShot('rkh', `<div class="rkl">${list.map(([k, say]) => { const r = R[k]; return `<div data-in="left" data-say="${say}"><b class="n"${String(r[0]).length > 2 ? ' style="font-size:68px"' : ''}>${r[0]}</b><img src="site/photos/${k}.jpg" alt=""><span><b>${r[1]}</b><em>${r[2]}</em></span><u>${r[3].toFixed(1)}<small>points</small></u>${rkMv(r[4])}</div>`; }).join('')}</div>`, o);
const rkTop = (k, img, say, pts, credit, pos, R = RK26, M = 550) => { const r = R[k]; return nxShot('rkt', `${nxBk(img)}<div class="pic mid" style="--h:900px;--y:286px"><img src="${img}" alt="" style="object-position:${pos || 'center'}"></div><div class="rkn" data-in="left" data-i="0">${r[0]}</div><div class="low"><div class="nm" data-in="up" data-i="0">${r[1]}<small>${r[2]}</small></div><div class="rkp" data-in="up" data-say="${pts}"><span data-a="count" data-say="${pts}" data-d="1" data-from="0" data-to="${r[3]}" data-dec="1">${r[3]}</span><small>of ${M} points</small></div><div class="rkb"><i class="a" data-a="bar" data-w="${(r[3] / M * 100).toFixed(1)}" data-say="${pts}"></i></div></div>`, { say, credit: 'Photo: ' + credit }); };
const rkSrc = (list, o = {}) => nxShot('rkh', `<div class="rks">${list.map(([say, t, sub, ks]) => `<div data-in="left" data-say="${say}"><span><b>${t}</b><em>${sub}</em></span>${ks.map(k => `<img src="site/photos/${k}.jpg" alt="">`).join('')}<u>${ks.length > 1 ? '12 each' : { obi: 'Obi', tinubu: 'Tinubu', atiku: 'Atiku' }[ks[0]]}</u></div>`).join('')}</div>`, o);
const rkFaces = (keys, per, o = {}) => nxShot('faces', `<div class="rest" style="--w:${Math.floor((1080 - 4 * (per - 1)) / per)}px;--rh:330px">${keys.map(k => `<img src="site/photos/${k}.jpg" alt="">`).join('')}</div>`, o);

xPush('rank-2026-12-26', 'The Naija Decides Rank: all 18, in order (26 Dec)',
  "Ask 8 sources who's leading and you get 3 different names. 🇳🇬 So we added them all up. The Naija Decides Rank, all 18 candidates, as of 25 Dec:\n\n1️⃣ Peter Obi (NDC) 460.2 of 550\n2️⃣ Bola Tinubu (APC) 402.8\n3️⃣ Atiku Abubakar (ADC) 378.4\n4. Makinde (APM)\n5. Onor (PDP)\n6. Duke (PRP) ⬆️2\n7. Sowore (AAC)\n8. Adebayo (SDP) ⬇️2\n9. Abbas-Bin (ADP)\n10. Omo-Aje (AA)\n11. Agada (YPP)\n12. Nwanyanwu (ZLP)\n13. Okwori (NDP)\n14. Sunday Okereke (LP)\n15. Yusuf (APP)\n16. Adenuga (BP)\n17. Nkem Okereke (NRM)\n18. Adebisi (DLA)\n\n⚠️ Not a poll. Not a forecast. 3 voter surveys count in full; 2 online polls, 2 projections and news coverage count half.\n\nThe only count that matters is on 16 January. Collect your PVC by Thursday 31 Dec.\n\nWho moves next? 👇 Live rank: link in bio.\n\nSources: SBM Intelligence, Harmattan Intelligence, 774 Elections, Oxford-Metro, \"Tinubu Must Go\" online poll (partisan), Politico.ng, Strata-AF, Google News. #Nigeria2027 #NigeriaDecides2027 #Election #PVC #INEC",
  [
    nx('', '', '', '', [
      bands([['site/news/n607.jpg', 'Atiku?', 'center 44%'], ['site/news/n432.jpg', 'Obi?', '60% 18%'], ['site/news/n659.jpg', 'Tinubu?', 'center 46%']], { h: 960, credit: 'Photos: Daily Trust, Daily Post, The Sun' }),
      f18({ say: 'So we added', head: 'So we added <span class="y">them all up</span>', pill: 'All 18 · as of 25 Dec' }),
    ], { html: '<div class="rk-hook" data-in="up">8 sources. <span class="y">Who’s leading?</span></div>' }),
    nx('?', 'How the rank works', 'Eight sources, added up', '', [
      foot('abuja', 438, 1, .7, { xl: 1, head: 'Not a poll. <span class="y">Not a forecast.</span>', credit: 'Footage: Abuja Drone Boys (Pexels)' }),
      steps('assets/footage/abuja/0200.jpg', [['Voter surveys', '×1', '3 voter surveys', 'SBM Intelligence · Harmattan · 774 Elections'], ['Online polls', '×½', '2 online polls', 'Oxford-Metro · “Tinubu Must Go” (partisan)', 1], ['projections', '×½', '2 projections', 'Politico.ng map · Strata-AF model', 1], ['news coverage', '×½', 'News coverage', 'Attention, not support', 1]], { say: 'Voter surveys', head: '', pill: 'Most possible: 550 points' }),
    ]),
    nx('1–3', 'The top three', 'Points out of 550 · as of 25 Dec', '', [
      rkTop('obi', 'site/news/n443.jpg', 'In first', 'four hundred and sixty', 'Daily Post', '62% center'),
      rkTop('tinubu', 'site/news/n612.jpg', 'Second', 'four hundred and three', 'Premium Times', '48% center'),
      rkTop('atiku', 'site/news/n449.jpg', 'Third', 'three hundred and seventy-eight', 'Tribune', '50% center'),
    ]),
    nx('!', 'Who’s first?', 'It depends who you ask', 'gold', [
      foot('lagos', 624, 320, .8, { xl: 1, head: 'But the sources <span class="y">disagree</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
      rkSrc([['Two voter surveys', '2 voter surveys', 'SBM · Harmattan', ['obi']], ['The largest survey', '774 Elections survey', '12,799 people', ['tinubu']], ['a projection', 'Strata-AF model', 'Projection', ['tinubu']], ['the news count', 'News coverage', 'Attention, not support', ['tinubu']], ['one online poll', 'Oxford-Metro poll', 'Online, open to all', ['tinubu']], ['Another online poll', '“Tinubu Must Go” poll', 'Online, partisan', ['atiku']], ['one map', 'Politico.ng map', 'States projected', ['obi', 'atiku', 'tinubu']]], { say: 'Two voter surveys' }),
    ]),
    nx('4+', '4th to 8th', '▲▼ places since 18 December', '', [
      rkFaces(['obi', 'tinubu', 'atiku', 'makinde', 'onor'], 3, { head: 'The top five <span class="y">haven’t moved</span>', pill: 'Since 18 December' }),
      rkRows([['makinde', 'Seyi Makinde'], ['onor', 'Sandy Onor'], ['duke', 'Donald Duke'], ['sowore', 'Omoyele Sowore'], ['adebayo', 'Adewole Adebayo']], { say: 'Seyi Makinde' }),
    ]),
    nx('9+', '9th to 18th: all under one point', '▲▼ places since 18 December', '', [
      rkFaces(['abbas', 'omo-aje', 'agada', 'nwanyanwu', 'okwori', 'okereke', 'kyusuf', 'adenuga', 'nkem', 'adebisi'], 5, { head: '10 candidates, <span class="y">under one point</span>' }),
      rkRows([['abbas', 'Abbas-Bin'], ['omo-aje', 'Omo-Aje'], ['agada', 'Agada'], ['nwanyanwu', 'Nwanyanwu'], ['okwori', 'Okwori']], { say: 'Abbas-Bin' }),
      rkRows([['okereke', 'Sunday Okereke'], ['kyusuf', 'Yusuf'], ['adenuga', 'Adenuga'], ['nkem', 'Nkem Okereke'], ['adebisi', 'Adebisi']], { say: 'Sunday Okereke' }),
    ]),
    nx('✓', 'You decide', 'Not a poll, a projection or a rank', 'gold', [
      foot('lagos', 624, 14, .8, { xl: 1, head: '16 January: <span class="y">you decide</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
      ph('assets/b48/pvc.jpg', { say: 'Collect your', head: 'Get your PVC by <span class="y">Thursday 31 Dec</span>', pill: 'At your INEC local government office' }),
      f18({ say: 'So who', head: 'Who <span class="y">moves next?</span>', pill: 'Tell us 👇 · Live rank: link in bio' }),
    ]),
    sources([
      '<b>Naija Decides Rank</b> snapshots of 25 Dec and 18 Dec 2026: total of weighted points, most possible 550',
      '<b>Surveys (×1):</b> SBM Intelligence, Wave 3 (Dec 2026; 1,135 voters, 14 states); Harmattan Intelligence, Wave 2 (30 Nov 2026; 1,000 voters, 12 states); 774 Elections (Nov 2026 fieldwork; 12,799 adults, all states + FCT)',
      '<b>Online polls (×½):</b> Oxford-Metro National Trust Poll (closed 7 Sep 2026); “Tinubu Must Go” online poll (24–25 Sep 2026, run by an anti-Tinubu group)',
      '<b>Projections (×½):</b> Politico.ng December map (15 Dec 2026); Strata-AF model (run of 25 Dec 2026)',
      '<b>News coverage (×½):</b> stories per candidate on Google News Nigeria, 18–24 Dec 2026. Attention, not support',
      'Photos: credited on screen; portraits from campaigns and news outlets · Footage: Abuja Drone Boys; Aduragbemi Akinboye (Pexels)',
    ]),
  ], [
    ['urgent',  "Ask eight sources who's leading this race, and you get three different names. So we added them all up."],
    ['serious', "First, the small print. It's not a poll, and it's not a forecast. Voter surveys count in full. Online polls, projections and news coverage count half."],
    ['serious', "In first: Peter Obi of the NDC, on four hundred and sixty points out of five hundred and fifty. Second: President Bola Tinubu of the APC, on four hundred and three. Third: Atiku Abubakar of the ADC, on three hundred and seventy-eight."],
    ['serious', "But the sources disagree. Two voter surveys put Obi first. The largest survey puts Tinubu first. So do a projection, the news count, and one online poll. Another online poll, by a group that opposes Tinubu, puts Atiku first. And one map gives all three twelve states each."],
    ['serious', "Since last week, the top five haven't moved. Seyi Makinde is fourth, and Sandy Onor is fifth. The climber is Donald Duke, up two places to sixth. Omoyele Sowore stays seventh, and Adewole Adebayo drops two, to eighth."],
    ['serious', "Then it's really tight. Ninth to eighteenth are all under one point: Abbas-Bin, Omo-Aje, Agada, Nwanyanwu, Okwori, Sunday Okereke, Yusuf, Adenuga, Nkem Okereke, and Adebisi."],
    ['fired',   "None of this decides the winner. You do, on January sixteenth. Collect your voter card by Thursday, December thirty-first. So who moves next? Tell us in the comments."],
  ]);
/* </explainers> */
/* <b27> */
/* ---------------- Brief #7: the last 48 hours, 25 to 26 December (Sun 27 Dec, 00:00 WAT) ---------------- */
{
  const B7 = 'assets/b27/';
  const ST37 = 'Abia Adamawa Akwa_Ibom Anambra Bauchi Bayelsa Benue Borno Cross_River Delta Ebonyi Edo Ekiti Enugu Gombe Imo Jigawa Kaduna Kano Katsina Kebbi Kogi Kwara Lagos Nasarawa Niger Ogun Ondo Osun Oyo Plateau Rivers Sokoto Taraba Yobe Zamfara Abuja_(FCT)'.split(' ').map(s => s.replace('_', ' '));
  window.VIDEOS.push({
    id: 'news-2026-12-27',
    voice: 'eleven',
    title: 'The last 48 hours · Brief #7',
    caption: "More than 50 people died in four crowd crushes in two days. Here's what happened in the last 48 hours. 🇳🇬\n\n⭐ Calabar, Lagos, Bauchi and Ebonyi: on Friday, 19 people died in a crush for free rice in Calabar. Vanguard says no giveaway was planned there. Daily Trust says at least three died in another in Lagos. On Saturday, a gate collapsed at Bauchi Government House, and the governor now says 21 people died. That evening, 12 more people died in Ebonyi. Police say the crowd had come to welcome a prominent man home, not for gifts. A victim's sister told Punch they came for gifts.\n1️⃣ Kebbi: police arrest an ADC Senate candidate over a killing at an APC office. Atiku wants him released. Nothing has been proven in court.\n2️⃣ Obi's land: Premium Times says records show three Abuja plots in his name. His spokesman has replied.\n3️⃣ The 25% rule: why Wike wants Obi and Atiku below it in Rivers.\n❗ Voter cards: collection ends Thursday 31 Dec. Monday is a public holiday. Never sell your card.\n\nWhich one matters most to you? Comment the number 👇\n\nSources: Punch, The Sun, Tribune, Premium Times, Vanguard, Daily Trust (25 to 27 Dec 2026). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #PVC #INEC",
    scenes: [
      nx('', '', '', '', [
        ph(B7 + 'crowd.jpg', { xl: 1, head: 'Calabar. Lagos. <span class="y">Bauchi. Ebonyi.</span>', credit: 'Photo: The Sun', pos: '58% center' }),
        ph(B7 + 'bauchi.jpg', { say: 'Two days', xl: 1, head: '25 & 26 <span class="y">December</span>', credit: 'Photo: Tribune', pos: '70% center' }),
        foot('candle', 360, 0, 1, { say: 'More than fifty', xl: 1, head: 'More than 50 <span class="y">people dead</span>', credit: 'Footage: Pexels' }),
        ph(B7 + 'crowd.jpg', { say: 'What went wrong', xl: 1, head: 'What went <span class="y">wrong?</span>', credit: 'Photo: The Sun', pos: '16% center' }),
        t48("Here's what happened", 'Fri 25 to Sat 26 December', ['crowd', 'mera', 'obiA', 'bauchi', 'wike', 'atikuP', 'igp', 'tinubuP', 'seyi', 'boxes'].map(k => B7 + k + '.jpg')),
      ]),
      nx('★', 'Top story', 'Calabar · Lagos · Bauchi · Ebonyi', 'red', [
        bands([[B7 + 'crowd.jpg', 'Calabar', '50% 40%'], [B7 + 'bauchi.jpg', 'Bauchi', '70% 50%']], { credit: 'Photos: The Sun, Tribune' }),
        ph(B7 + 'crowd.jpg', { say: 'On Friday in', name: 'Calabar, Cross River', role: 'Christmas Day', head: '19 people <span class="y">died</span>', credit: 'Photo: The Sun', pos: '40% center' }),
        art('calsun', 25, 1, { say: 'in a crush', hl: 'crush for free', bk: B7 + 'crowd.jpg' }),
        ph(B7 + 'seyi2.jpg', { say: 'at the office', name: 'Seyi Tinubu, on Saturday', role: 'Patron of the City Boy Movement, visiting victims', credit: 'Photo: Punch', h: 860, y: 330, pos: '30% top' }),
        ph(B7 + 'crowd2.jpg', { say: 'Many had heard', head: 'They expected <span class="y">free rice</span>', credit: 'Photo: Vanguard', h: 960, y: 250, pos: '40% center' }),
        ph(B7 + 'crowd2.jpg', { say: 'But Vanguard says', head: 'No giveaway <span class="y">was planned there</span>', pill: 'Vanguard <span>27 Dec</span>', credit: 'Photo: Vanguard', h: 960, y: 250, pos: '88% center' }),
        ph(B7 + 'igp.jpg', { say: 'Police questioned him', name: 'Inspector-General of Police', role: 'Has ordered an investigation', head: 'Senator questioned, <span class="y">then released</span>', pill: 'Vanguard <span>25 Dec</span>', credit: 'Photo: Vanguard', h: 860, y: 286, pos: '46% center' }),
        ph(B7 + 'crowd.jpg', { say: 'They say he', head: 'Crowd came <span class="y">uninvited</span>', claim: 1, pill: 'by the senator, via police', credit: 'Photo: The Sun', pos: '80% center' }),
        art('calcity', 26, 1, { say: 'The movement says', hl: 'it didn\'t organise', bk: B7 + 'seyi.jpg', claim: 1, pill: 'by the City Boy Movement' }),
        foot('lagos', 624, 60, .8, { say: 'The same day', name: 'Lagos', role: 'The crush was in Falomo, on Christmas Day', head: 'Another <span class="y">rice crush</span>', credit: 'Footage: Aduragbemi Akinboye (Pexels)' }),
        art('laglag', 26, 1, { say: 'at least three', hl: 'three people died', bk: B7 + 'crowd.jpg' }),
        ph(B7 + 'bauchi.jpg', { say: 'On Saturday, a gate', name: 'Bauchi', role: 'The hospital trauma centre', head: 'A gate <span class="y">collapsed</span>', credit: 'Photo: Tribune', pos: '66% center' }),
        art('bautrib', 26, 1, { say: 'at Bauchi Government', hl: 'as crowds came', bk: B7 + 'bauchi.jpg' }),
        art('bautrib', 26, 2, { say: 'He says about', hl: 'about twenty women', bk: B7 + 'bauchi.jpg', pill: 'Governor Bala Mohammed, of the APM' }),
        art('eb12', 27, 1, { say: 'That evening', hl: 'twelve more people', bk: 'assets/b27/candle.jpg', pill: 'Confirmed by Ebonyi police' }),
        art('eb12', 27, 2, { say: 'Police say the', hl: 'crowd came to', bk: 'assets/b27/candle.jpg', pill: 'Police say it was not about gifts' }),
        art('ebsis', 27, 1, { say: 'A victim\'s sister', hl: 'sister disagrees', bk: 'assets/b27/candle.jpg', claim: 1, pill: 'by a victim’s sister, in Punch' }),
        ph(B7 + 'tinubuP.jpg', { say: 'On Calabar', name: 'Bola Tinubu', role: 'President, APC candidate', head: '“Improve <span class="y">how we give</span>”', credit: 'Photo: Punch', h: 860, y: 290, pos: '52% center' }),
        ph(B7 + 'obiB.jpg', { say: 'Obi says hunger', name: 'Peter Obi', role: 'NDC candidate', head: '“Hunger drove <span class="y">them there</span>”', credit: 'Photo: The Sun', h: 860, y: 290, pos: '46% center' }),
      ]),
      nx('1', 'The Kebbi arrest', 'ADC · APC · Police', 'red', [
        ph(B7 + 'mera.jpg', { name: 'Ibrahim Mera', role: 'ADC Senate candidate, Kebbi North', head: 'Arrested <span class="y">with three others</span>', credit: 'Photo: Punch', h: 860, y: 290, pos: '48% top' }),
        art('kebpun', 26, 1, { say: 'after a man', hl: 'gave the attackers', bk: B7 + 'mera.jpg', claim: 1, pill: 'by Kebbi police' }),
        ph(B7 + 'atikuP.jpg', { say: 'Atiku wants him', name: 'Atiku Abubakar', role: 'ADC candidate for president', head: 'Wants him <span class="y">released</span>', credit: 'Photo: Punch', h: 960, y: 230, pos: '52% center' }),
        art('kebpt', 26, 1, { say: 'and accuses the', hl: 'APC governor of', bk: B7 + 'atikuP.jpg', claim: 1, pill: 'by Atiku' }),
        art('kebpt', 26, 2, { say: 'But his statement', hl: "doesn't answer", bk: B7 + 'atikuP.jpg' }),
        ph(B7 + 'mera.jpg', { say: 'And nothing has', name: 'Ibrahim Mera', head: 'Nothing proven <span class="y">in court</span>', credit: 'Photo: Punch', h: 860, y: 290, pos: '48% top' }),
      ]),
      nx('2', 'Obi’s land', 'Peter Obi · Abuja', 'gold', [
        ph(B7 + 'obiA.jpg', { name: 'Peter Obi', role: 'NDC candidate', head: 'Does he own <span class="y">land in Abuja?</span>', credit: 'Photo: Premium Times', h: 920, y: 260, pos: '54% center' }),
        art('obiland', 26, 1, { say: 'In January', hl: "doesn't have a", bk: B7 + 'obiA.jpg' }),
        art('obiland', 26, 2, { say: 'Premium Times says', hl: 'three plots in', bk: B7 + 'obiA.jpg', claim: 1, pill: 'by Premium Times' }),
        ph(B7 + 'obiC.jpg', { say: 'His spokesman says', name: 'Peter Obi', role: 'NDC candidate', head: '“If <span class="y">this is true…</span>”', pill: 'Said by his spokesman, Valentine Obienyem', credit: 'Photo: Premium Times', h: 860, y: 290, pos: '60% center' }),
        art('obirep', 26, 1, { say: 'three plots is', hl: 'plots is still', bk: B7 + 'obiC.jpg', claim: 1, pill: 'by Obi’s spokesman' }),
        art('obirep', 26, 2, { say: 'The paper says', hl: 'leaves its main', bk: B7 + 'obiC.jpg' }),
      ]),
      nx('3', 'The 25% rule', 'Wike · Rivers', '', [
        ph(B7 + 'wike.jpg', { name: 'Nyesom Wike', role: 'Abuja minister, backing Tinubu', credit: 'Photo: Punch', h: 1040, y: 220, pos: '44% center' }),
        art('wike25', 26, 1, { say: 'to stop Obi', hl: 'stop Obi and', bk: B7 + 'wike.jpg' }),
        ph(B7 + 'boxes.jpg', { say: 'Why that number', xl: 1, head: 'Why <span class="y">25%?</span>', credit: 'Photo: The Sun', pos: '40% center' }),
        steps(B7 + 'boxes.jpg', [['To win in', '1', 'Get the most votes'], ['at least a quarter', '2', 'Get at least ¼ of the votes', 'in two-thirds of the states and Abuja', 1]], { say: 'To win in', head: 'Two rules <span class="y">to win</span>' }),
      ]),
      nx('!', 'Your move', 'INEC voter cards', 'gold', [
        ph(B4 + 'pvc.jpg', { head: 'Collection ends <span class="y">Thursday 31 Dec</span>', credit: 'Photo: Daily Trust' }),
        art('hol', 21, 1, { say: 'and Monday is', hl: 'Monday is a', bk: B4 + 'pvc.jpg' }),
        art('pvccash', 26, 1, { say: 'Daily Trust says', hl: 'being offered cash', bk: B4 + 'pvc.jpg', claim: 1, pill: 'by Daily Trust' }),
        art('pvccash', 26, 2, { say: "Don't sell", hl: 'A fine of', bk: B4 + 'pvc.jpg' }),
        ph(B4 + 'inec.jpg', { say: 'Go yourself', name: 'Go yourself', head: 'Your INEC <span class="y">local govt office</span>', h: 640, y: 320 }),
      ]),
      nx('?', 'Your turn', 'Comment the number', '', [
        `<div class="shot">${nxBk(B7 + 'crowd.jpg')}${[['★', 'red', 'Christmas tragedies', B7 + 'bauchi.jpg', '70% 50%'], ['1', 'red', 'The Kebbi arrest', B7 + 'mera.jpg', '50% 12%'], ['2', 'gold', 'Obi’s land', B7 + 'obiA.jpg', '56% 30%'], ['3', '', 'The 25% rule', B7 + 'wike.jpg', '46% 30%']].map(([n, c, t, i, pos], j) => `<div class="pick" data-in="${j % 2 ? 'right' : 'left'}" data-i="${j}" style="top:${326 + j * 236}px;height:236px"><img src="${i}" alt="" style="position:absolute;top:0;right:0;width:660px;object-position:${pos};-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%);mask-image:linear-gradient(90deg,transparent,#000 38%)"><div><span class="nb-num ${c}">${n}</span>${t}</div></div>`).join('')}</div>`,
      ]),
      sources([
        '<b>The Sun</b>, 25 & 26 Dec 2026: Calabar deaths; Obi’s statement · <b>Punch</b>, 25 & 26 Dec: Tinubu’s statement; City Boy Movement; Kebbi police; Wike in Port Harcourt',
        '<b>Tribune</b>, 26 Dec: Bauchi Government House · <b>Vanguard</b>, 25 to 27 Dec: police question and release the senator; no giveaway planned at the venue; Bauchi police investigation · <b>Daily Trust</b>, 26 Dec: Lagos deaths · <b>Punch</b>, 27 Dec: Ebonyi police statement; a victim’s sister',
        '<b>Premium Times</b>, 26 Dec: Atiku on the Kebbi arrest; Obi’s Abuja land records; his spokesman’s reply',
        'Voter cards: <b>Daily Trust</b>, 18 & 26 Dec; <b>Punch</b>, 21 Dec (public holidays) · The 25% rule: 1999 Constitution, section 134 · Articles are shown as published, highlights are ours',
      ]),
    ],
  });
  window.NARRATION['news-2026-12-27'] = [
    ['serious', "Four deadly crowd crushes. Two days. More than fifty people dead. What went wrong? Here's what happened in the last forty-eight hours."],
    ['serious', "First, the Christmas tragedies. On Friday in Calabar, nineteen people died in a crush for free rice, at the office of the City Boy Movement, a group that supports President Tinubu. Many had heard a senator, Asuquo Ekpenyong, would share rice. But Vanguard says no giveaway was planned there. Police questioned him and let him go. They say he told them the crowd came uninvited. The movement says it didn't organise anything. The same day, Daily Trust says at least three people died in another rice crush, in Lagos. On Saturday, a gate collapsed at Bauchi Government House, as crowds came to greet the governor. He says about twenty women died. That evening, twelve more people died in Ebonyi. Police say the crowd came to welcome a prominent man home, not for gifts. A victim's sister disagrees. On Calabar, Tinubu says we must improve how we give. Obi says hunger drove them there."],
    ['serious', "Number one. Kebbi. Police arrested the ADC's Senate candidate, Ibrahim Mera, and three others, after a man was killed at an APC office. Police allege he gave the attackers a vehicle. Atiku wants him released, and accuses the APC governor of ordering the arrest. But his statement doesn't answer the police claims. And nothing has been proven in court."],
    ['serious', "Number two. Obi's land. In January, Peter Obi said he doesn't have a house or land in Abuja. Premium Times says land records show three plots in his name. His spokesman says that if it's true, three plots is still modest for a former governor. The paper says that leaves its main findings unanswered."],
    ['serious', "Number three. The twenty-five percent rule. Nyesom Wike, Tinubu's minister, told young people in Rivers to stop Obi and Atiku getting twenty-five percent there. Why that number? To win in the first round, the top candidate also needs at least a quarter of the votes in two-thirds of the states, and Abuja."],
    ['serious', "Your move. Your voter card. Collection ends on Thursday, and Monday is a public holiday. Daily Trust says some people are being offered cash for their cards. Don't sell. It's a crime. A fine of at least five million naira, at least two years in prison, or both. Go yourself, to your INEC local government office."],
    ['fired', "Your turn. The Christmas tragedies, the Kebbi arrest, Obi's land, or the twenty-five percent rule? Which one matters most to you? Comment the number."],
    ['calm', 'The sources are on screen.'],
  ];
}
/* </b27> */
/* <b29> */
/* ---------------- Brief #8: the last 48 hours, 27 to 28 December (Tue 29 Dec) ---------------- */
{
  const B7 = 'assets/b27/', B9 = 'assets/b29/';
  window.VIDEOS.push({
    id: 'news-2026-12-29',
    voice: 'eleven',
    title: 'The last 48 hours · Brief #8',
    caption: "At least 52 people dead. Two bank letters that don't match. And a phone ban that doesn't exist. Here's what happened in the last 48 hours. 🇳🇬\n\n⭐ Christmas tragedies: police count 52 dead: 19 in Calabar, 21 in Bauchi, 12 in Ebonyi. Cross River State says it's paying 22 bereaved families in Calabar. Daily Trust says at least three more died in Lagos. The police chief says careless organisers could be prosecuted. Obi calls it a failure of government. Senator Oshiomhole (APC) says handouts are as old as Nigeria and hardship isn't to blame.\n1️⃣ Obi's bank account: his aide shared a Fidelity Bank letter saying the account was real, and the bank has confirmed it wrote it. Premium Times published an earlier Fidelity letter saying the bank couldn't find that number. We found no public explanation of the difference. No court has ruled on it.\n2️⃣ The ADC fight: Atiku was still on INEC's list on Saturday. A rival faction wants Chris Uba. The ADC says Atiku stays. Donald Duke says he hasn't stepped down for Obi.\n3️⃣ False: police did not ban phones at polling units. INEC says phones can come to the polling unit, but not into the voting cubicle.\n4️⃣ The promises: Atiku on subsidies, Makinde on free power units for eligible homes with meters, Obi on free basic education. Tinubu presents his 2027 budget on Tuesday.\n❗ INEC's chairman says there'll be no postponement. Voter card collection ends Thursday 31 December.\n\nWhich one matters most to you? Comment the number 👇\n\nSources: Punch, Channels, Premium Times, TheNiche, Blueprint, Daily Post, Tribune, Vanguard, Daily Trust (23 to 28 Dec 2026). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #PVC #INEC",
    scenes: [
      nx('', '', '', '', [
        ph(B7 + 'crowd.jpg', { xl: 1, head: 'At least 52 <span class="y">people dead</span>', credit: 'Photo: The Sun', pos: '40% center' }),
        stack([['b9let', 28], ['b9pt', 28, 'letters that']], { say: 'Two bank letters', bk: B9 + 'obiL.jpg', top: 330, gap: 400, head: 'They <span class="y">don’t match</span>', pill: 'Headlines as published' }),
        foot('phone', 360, 0, 1, { say: 'And a phone', xl: 1, head: 'Phone ban? <span class="y">False.</span>', credit: 'Footage: Mixkit' }),
        t48("Here's what happened", 'Sun 27 to Mon 28 December', [B7 + 'bauchi', B9 + 'obiL', B9 + 'key', B9 + 'atikuC', B7 + 'boxes', B9 + 'makP', B9 + 'tinubuT', B9 + 'duke', B9 + 'gov', B7 + 'igp'].map(k => k + '.jpg')),
      ]),
      nx('★', 'Christmas tragedies', 'Calabar · Bauchi · Ebonyi', 'red', [
        bands([[B7 + 'crowd.jpg', 'Calabar', '50% 40%'], [B7 + 'bauchi.jpg', 'Bauchi', '70% 50%']], { credit: 'Photos: The Sun, Tribune' }),
        art('b9p52', 28, 1, { say: 'Police have now', hl: 'their count is', bk: B7 + 'candle.jpg', pill: 'Lagos: at least 3 more, says Daily Trust' }),
        ph(B7 + 'crowd2.jpg', { say: 'Nineteen in Calabar', name: 'Calabar, Cross River', role: 'City Boy Movement office, Christmas Day', head: '19 dead, <span class="y">police say</span>', credit: 'Photo: Vanguard', h: 960, y: 250, pos: '40% center' }),
        art('b9fam', 28, 1, { say: 'But the state', hl: 'twenty-two bereaved families', bk: B7 + 'crowd2.jpg', pill: 'Cross River State government' }),
        art('calcity', 26, 1, { say: 'The group says', hl: "didn't organise anything", bk: B7 + 'crowd.jpg', claim: 1, pill: 'by the City Boy Movement' }),
        ph(B7 + 'bauchi.jpg', { say: 'Twenty-one in Bauchi', name: 'Bauchi', role: 'Outside the hospital trauma centre', head: '21 people <span class="y">died</span>', credit: 'Photo: Tribune', pos: '66% center' }),
        ph(B9 + 'gov.jpg', { say: 'The governor told', name: 'Bala Mohammed', role: 'Governor of Bauchi, APM', credit: 'Photo: Daily Post', h: 900, y: 270, pos: '46% center' }),
        art('b9bau', 27, 1, { say: 'I am sorry', hl: 'am sorry I', bk: B9 + 'gov.jpg' }),
        ph(B7 + 'igp.jpg', { say: 'Now the police', name: 'Inspector-General of Police', role: 'Olatunji Disu', credit: 'Photo: Vanguard', h: 860, y: 286, pos: '46% center' }),
        art('b9p52', 28, 2, { say: 'says careless organisers', hl: 'could be prosecuted', bk: B7 + 'igp.jpg' }),
        art('b9obich', 28, 1, { say: 'Obi calls the', hl: 'a failure of', bk: B9 + 'obiL.jpg', pill: 'Peter Obi, NDC candidate' }),
        ph(B9 + 'oshio.jpg', { say: 'APC senator Adams', name: 'Adams Oshiomhole', role: 'APC senator', head: 'Hardship <span class="y">isn’t to blame</span>', claim: 1, pill: 'by Senator Oshiomhole', credit: 'Photo: Vanguard', h: 900, y: 270, pos: '58% center' }),
      ]),
      nx('1', 'Obi’s bank account', 'Peter Obi · Fidelity Bank', 'gold', [
        ph(B9 + 'obiL.jpg', { name: 'Peter Obi', role: 'NDC candidate', head: 'Was the <span class="y">account real?</span>', credit: 'Photo: Premium Times', h: 920, y: 260, pos: '62% center' }),
        art('b9pt', 28, 1, { say: 'Premium Times says', hl: "that didn't exist", bk: B9 + 'obiL.jpg', claim: 1, pill: 'by Premium Times' }),
        art('b9let', 28, 1, { say: 'On Monday his', hl: 'account was real', bk: B9 + 'obiL.jpg', pill: 'Letter 1 <span>shared by Obi’s aide</span>' }),
        art('b9let', 28, 2, { say: 'and its number', hl: 'number changed later', bk: B9 + 'obiL.jpg', pill: 'Letter 1 <span>number hidden by us</span>' }),
        stack([['b9let', 28], ['b9pt', 28, 'Premium Times published']], { say: 'Hours after that', bk: B9 + 'obiL.jpg', top: 330, gap: 400, head: 'Two <span class="y">different letters</span>', pill: 'Headlines as published' }),
        art('b9pt', 28, 2, { say: 'It says the bank', hl: "couldn't find that", bk: B9 + 'obiL.jpg', pill: 'Letter 2 <span>5 October, to the EFCC</span>' }),
        art('b9fid', 28, 1, { say: 'Then on Monday', hl: 'confirmed it wrote', bk: B9 + 'obiL.jpg', pill: 'Letter 1 <span>confirmed by the bank</span>' }),
        stack([['b9fid', 28], ['b9pt', 28, 'why the two']], { say: 'We found no', bk: B9 + 'obiL.jpg', top: 330, gap: 400, head: 'Why the <span class="y">difference?</span>', pill: 'No public explanation found' }),
        ph(B9 + 'obiL.jpg', { say: 'And no court', name: 'Peter Obi', role: 'NDC candidate', head: 'No court <span class="y">has ruled</span>', credit: 'Photo: Premium Times', h: 920, y: 260, pos: '62% center' }),
      ]),
      nx('2', 'The ADC fight', 'Atiku · Uba · INEC', 'red', [
        ph(B9 + 'atikuC.jpg', { name: 'Atiku Abubakar', role: 'ADC candidate', head: 'Is he still <span class="y">on the ballot?</span>', credit: 'Photo: Channels', h: 920, y: 260, pos: '56% center' }),
        art('b9ctc', 27, 1, { say: 'Atiku was still', hl: "on INEC's list", bk: B9 + 'atikuC.jpg' }),
        art('b9uba', 28, 1, { say: 'But a rival', hl: 'with Chris Uba', bk: B4 + 'gombe2.jpg', pill: 'The faction led by Nafiu Bala Gombe' }),
        ph(B9 + 'key.jpg', { say: 'Festus Keyamo a', name: 'Festus Keyamo', role: 'Minister in Tinubu’s government', head: 'Wants INEC <span class="y">to clarify</span>', credit: 'Photo: Vanguard', h: 920, y: 260, pos: '48% center' }),
        art('b9key', 28, 1, { say: 'says INEC must', hl: 'must settle it', bk: B9 + 'key.jpg' }),
        art('adcsc', 23, 1, { say: 'An appeal court', hl: 'against the leaders', bk: B4 + 'supreme.jpg', pill: 'The ADC says it will go to the Supreme Court' }),
        art('b9key', 28, 2, { say: "but it didn't rule", hl: "didn't rule on", bk: B9 + 'key.jpg', pill: 'Premium Times read the ruling the same way' }),
        art('adcsc', 23, 2, { say: 'The ADC says', hl: 'he stays', bk: B9 + 'atikuC.jpg' }),
        ph(B9 + 'duke.jpg', { say: 'And Donald Duke', name: 'Donald Duke', role: 'PRP candidate', head: 'Not stepping <span class="y">down for Obi</span>', pill: 'Vanguard <span>28 Dec</span>', credit: 'Photo: Vanguard', h: 900, y: 270, pos: '48% center' }),
      ]),
      nx('3', 'Fact-check: phones', 'Police · INEC', '', [
        foot('phone2', 294, 0, 1, { name: 'Phones at polling units', head: 'Banned? <span class="y">No.</span>', credit: 'Footage: Mixkit' }),
        art('b9ph', 28, 1, { say: 'A viral video', hl: 'has a false', bk: B4 + 'police.jpg', pill: 'About the police commissioner’s video' }),
        art('b9ph', 28, 2, { say: "INEC's rule is", hl: 'You can bring', bk: B7 + 'boxes.jpg' }),
        art('b9ph', 28, 3, { say: "But don't take", hl: 'the voting cubicle', bk: B7 + 'boxes.jpg' }),
        foot('phone', 360, 150, 1, { say: "and don't photograph", head: 'No photos of <span class="y">anyone voting</span>', credit: 'Footage: Mixkit' }),
      ]),
      nx('4', 'The promises', 'Who pays for them?', 'gold', [
        nxShot('bands', `${nxBk(B7 + 'boxes.jpg')}${[['atikuV', 'Atiku', '44% 30%'], ['makP', 'Makinde', '50% 30%'], ['obiL', 'Obi', '62% 30%'], ['tinubuT', 'Tinubu', '56% 40%']].map(([k, n, pos], i) => `<div class="band" data-in="${i % 2 ? 'right' : 'left'}" data-i="${i}" style="left:${i % 2 * 540}px;right:auto;width:540px;top:${322 + (i >> 1) * 490}px;height:490px"><img src="${B9}${k}.jpg" alt="" style="object-position:${pos}"><b>${n}</b></div>`).join('')}`, { credit: 'Photos: Vanguard, Punch, Premium Times, Tribune' }),
        ph(B9 + 'atikuV.jpg', { say: 'Atiku bring', name: 'Atiku Abubakar', role: 'ADC candidate', head: 'Bring back <span class="y">subsidies</span>', credit: 'Photo: Vanguard', h: 900, y: 270, pos: '48% center' }),
        art('b9ati', 28, 1, { say: 'and electricity subsidies', hl: 'electricity subsidies', bk: B9 + 'atikuV.jpg', pill: 'Atiku Abubakar, ADC' }),
        ph(B9 + 'makP.jpg', { say: 'Makinde fifty', name: 'Seyi Makinde', role: 'APM candidate', head: '50 free units <span class="y">a month</span>', credit: 'Photo: Punch', h: 900, y: 270, pos: '50% center' }),
        art('b9mak', 27, 1, { say: 'for homes with', hl: 'homes with a', bk: B9 + 'makP.jpg', pill: 'Seyi Makinde, APM' }),
        art('b9mak', 27, 2, { say: 'using money now', hl: 'now spent on', bk: B9 + 'makP.jpg', pill: 'His own estimate' }),
        ph(B9 + 'obiL.jpg', { say: 'Obi free', name: 'Peter Obi', role: 'NDC candidate', head: 'Free basic <span class="y">education</span>', credit: 'Photo: Premium Times', h: 900, y: 270, pos: '62% center' }),
        art('b9obs', 28, 1, { say: 'compulsory basic education', hl: 'basic education', bk: B9 + 'obiL.jpg', pill: 'Peter Obi, NDC' }),
        ph(B9 + 'tinubuT.jpg', { say: 'And President Tinubu', name: 'Bola Tinubu', role: 'President, APC candidate', head: 'His <span class="y">2027 budget</span>', credit: 'Photo: Tribune', h: 900, y: 270, pos: '56% center' }),
        art('b9bud', 27, 1, { say: 'budget to lawmakers', hl: 'to lawmakers this', bk: B9 + 'tinubuT.jpg' }),
        f18({ say: 'So ask every', head: 'Where will <span class="y">the money come from?</span>' }),
      ]),
      nx('!', 'Your move', 'INEC voter cards', 'gold', [
        ph(B9 + 'amup.jpg', { name: 'Joash Amupitan', role: 'INEC chairman', head: 'Election date <span class="y">stays</span>', credit: 'Photo: Vanguard', h: 900, y: 270, pos: '46% center' }),
        art('b9nop', 28, 1, { say: "says there'll", hl: 'no postponement', bk: B9 + 'amup.jpg', pill: 'Voting day <span>Saturday 16 January</span>' }),
        ph(B4 + 'pvc.jpg', { say: 'So get your', head: 'Your <span class="y">voter card</span>', credit: 'Photo: Daily Trust' }),
        foot('hourglass', 300, 0, 1, { say: 'Collection ends this', xl: 1, head: 'Ends Thursday <span class="y">31 Dec</span>', credit: 'Footage: Mixkit' }),
        ph(B4 + 'inec.jpg', { say: 'Go yourself', name: 'Go yourself', head: 'Your INEC <span class="y">local govt office</span>', h: 640, y: 320 }),
        ph(B4 + 'pvc.jpg', { say: 'No card no', xl: 1, head: 'No card, <span class="y">no vote</span>', credit: 'Photo: Daily Trust', pos: '30% center' }),
      ]),
      nx('?', 'Your turn', 'Comment the number', '', [
        `<div class="shot">${nxBk(B7 + 'crowd.jpg')}${[['★', 'red', 'Christmas tragedies', B7 + 'bauchi.jpg', '70% 50%'], ['1', 'gold', 'The bank letters', B9 + 'obiL.jpg', '62% 32%'], ['2', 'red', 'The ADC fight', B9 + 'atikuC.jpg', '56% 10%'], ['3', '', 'The phone rumour', B9 + 'phone.jpg', '50% 50%'], ['4', 'gold', 'The promises', B7 + 'boxes.jpg', '40% 60%']].map(([n, c, t, i, pos], j) => `<div class="pick" data-in="${j % 2 ? 'right' : 'left'}" data-i="${j}" style="top:${322 + j * 192}px;height:192px"><img src="${i}" alt="" style="position:absolute;top:0;right:0;width:660px;object-position:${pos};-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%);mask-image:linear-gradient(90deg,transparent,#000 38%)"><div><span class="nb-num ${c}">${n}</span>${t}</div></div>`).join('')}</div>`,
      ]),
      sources([
        '<b>Punch</b>, 26 to 28 Dec 2026: 52 deaths in three states; City Boy Movement; Bauchi governor; the aide’s letter; INEC’s candidate list; Makinde; Obi in Sokoto · <b>Daily Trust</b>, 26 Dec: Lagos deaths',
        '<b>Premium Times</b>, 28 Dec: the 5 October Fidelity letter; the phone claim; Atiku in Kwara · <b>Channels</b>, 28 Dec: Obi on the deaths; INEC’s chairman · <b>TheNiche</b>, 28 Dec: the bank’s confirmation · <b>Vanguard</b>, 28 Dec: Oshiomhole; Duke; the two letters',
        '<b>Blueprint</b>, 28 Dec: the ADC faction’s letter to INEC · <b>Daily Post</b>, 28 Dec: Keyamo · <b>Tribune</b>, 23, 27 & 28 Dec: ADC on the court ruling; the 2027 budget; Cross River’s payments',
        'Voter card deadline: INEC · Phones: INEC’s 2026 election guidelines · Articles are shown as published, highlights are ours, bank account numbers hidden by us',
      ]),
    ],
  });
  window.NARRATION['news-2026-12-29'] = [
    ['serious', "Fifty-two people dead. Two bank letters that don't match. And a phone ban that doesn't exist. Here's what happened in the last forty-eight hours."],
    ['serious', "First, the Christmas tragedies. Police have now confirmed twelve deaths in Ebonyi, so their count is fifty-two in three states. Nineteen in Calabar, at the office of a group that backs President Tinubu. But the state says it's paying twenty-two bereaved families there. The group says it didn't organise anything. Twenty-one in Bauchi, after a gate collapsed at Government House. The governor told families: I am sorry. I feel very guilty. Now the police chief says careless organisers could be prosecuted. Obi calls the deaths a failure of government. APC senator Adams Oshiomhole says handouts are as old as Nigeria, and hardship isn't to blame."],
    ['serious', "Number one. Obi's bank account. Premium Times says Peter Obi declared a bank account that didn't exist, in two thousand and six, and again in twenty ten. On Monday, his aide shared a letter from Fidelity Bank. It says the account was real, and its number changed later. Hours after that, Premium Times published a different Fidelity letter. It says the bank couldn't find that number. Then on Monday night, the bank confirmed it wrote the first letter. We found no public explanation of why the two don't match. And no court has ruled on it."],
    ['serious', "Number two. Who is the ADC's candidate? Atiku was still on INEC's list this weekend. But a rival faction wants him replaced with Chris Uba. Festus Keyamo, a minister under Tinubu, says INEC must settle it before voting day. An appeal court ruled against the leaders who ran the primary Atiku won, but it didn't rule on him. The ADC says he stays. And Donald Duke says he has not stepped down for Obi. Opposition parties are still talking."],
    ['serious', "Number three. No, police did not ban phones at polling units. A viral video of the Lagos police commissioner has a false caption. INEC's rule is simple. You can bring your phone to the polling unit. But don't take it into the voting cubicle, and don't photograph anyone voting."],
    ['serious', "Number four. The promises. Atiku: bring back fuel and electricity subsidies. Makinde: fifty free units of power a month for homes with a meter, using money now spent on subsidies. Obi: free, compulsory basic education. And President Tinubu takes his twenty twenty-seven budget to lawmakers this Tuesday. So ask every candidate: where will the money come from?"],
    ['serious', "Your move. INEC's chairman says there'll be no postponement. So get your voter card. Collection ends this Thursday, December thirty-first. Go yourself, to your INEC local government office. No card, no vote."],
    ['fired', "Your turn. The Christmas tragedies, the bank letters, the ADC fight, the phone rumour, or the promises? Which one matters most to you? Comment the number."],
    ['calm', 'The sources are on screen.'],
  ];
}
/* </b29> */
/* <b31> */
/* ---------------- Brief #9: the last 48 hours, 29 to 30 December (Thu 31 Dec) ---------------- */
{
  const B7 = 'assets/b27/', B9 = 'assets/b29/', B1 = 'assets/b31/', FP = 'assets/fourp/';
  window.VIDEOS.push({
    id: 'news-2026-12-31',
    voice: 'eleven',
    title: 'The last 48 hours · Brief #9',
    caption: "23 people killed in campaign violence. A ₦69 trillion budget. And Atiku's party goes to the Supreme Court. Here's what happened in the last 48 hours. 🇳🇬\n\n⭐ Campaign violence: the National Peace Committee links 23 deaths to 258 breaches of the peace deal, and says it's not just one party. In Kogi, police say an ADC member was shot dead and seven people were hurt. The ADC blames APC supporters; the APC says its convoy was shot at and blames the ADC candidate's side. In Kano, the Tinubu Must Go Movement says its members were attacked with knives. In Kaduna, the APC says 131 of its billboards were destroyed; the ADC denies any part in it, and police say they've arrested 55 suspects.\n1️⃣ The ballot: the ADC has appealed to the Supreme Court and warned INEC not to remove its candidates. The ruling didn't cancel Atiku's nomination or confirm it. He also questions the timing of four new INEC commissioners. Tinubu told them they work for no candidate, \"not even for me\".\n2️⃣ Obi's bank account: Fidelity Bank told the EFCC it couldn't find it, then confirmed it to Obi. We found no public explanation. Obi calls it a smear campaign. No court has ruled on it.\n3️⃣ The budget: for every ₦100 of planned spending, ₦59 is covered by expected income and ₦28 goes to debts. It's still a proposal.\n4️⃣ Petrol: Atiku would bring subsidy back. The SDP calls subsidy a scam and promises ₦200 a litre.\n❗ INEC has extended voter card collection by a week, to Thursday 7 January. Go yourself: nobody can collect it for you.\n\nWhich one matters most to you? Comment the number 👇\n\nSources: The Sun, Punch, Daily Trust, New Telegraph, Premium Times, TheNiche (28 to 30 Dec 2026). Full stories on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #PVC #INEC",
    scenes: [
      nx('', '', '', '', [
        ph(B1 + 'policeB.jpg', { xl: 1, head: '23 people <span class="y">killed</span>', pill: 'Source: National Peace Committee', credit: 'Photo: Punch', pos: '30% center' }),
        ph(B1 + 'budget.jpg', { say: 'A sixty-nine trillion', xl: 1, head: '₦69 trillion <span class="y">budget</span>', credit: 'Photo: Premium Times', pos: '62% center' }),
        ph(B4 + 'supreme.jpg', { say: "And Atiku's party", xl: 1, head: 'Supreme <span class="y">Court</span>', credit: 'Photo: Punch' }),
        t48("Here's what happened", 'Tue 29 to Wed 30 December', [B1 + 'policeB', B1 + 'budget', B9 + 'atikuC', B4 + 'supreme', B1 + 'obiD', B1 + 'tinDesk', FP + 'nozzle', B1 + 'adeb', B1 + 'bvas', B4 + 'inec'].map(k => k + '.jpg')),
      ]),
      nx('★', 'Campaign violence', 'Kogi · Kano · Kaduna', 'red', [
        ph(B1 + 'policeB.jpg', { head: 'What it has <span class="y">cost so far</span>', credit: 'Photo: Punch', pos: '30% center' }),
        art('b31npc', 30, 1, { say: 'has already cost', hl: 'twenty-three lives', bk: B1 + 'policeB.jpg', pill: 'National Peace Committee' }),
        art('b31npc', 30, 2, { say: 'It counts two', hl: 'fifty-eight breaches', bk: B1 + 'policeB.jpg', pill: 'National Peace Committee' }),
        art('b31npc', 30, 3, { say: "and says it's", hl: 'just one party', bk: B1 + 'policeB.jpg', pill: 'National Peace Committee' }),
        art('b31kog', 29, 1, { say: 'On Monday an', hl: 'seven others were', bk: B4 + 'police.jpg', pill: 'Kogi State Police' }),
        art('b31kdt', 30, 1, { say: 'The ADC blames', hl: 'blames APC supporters', bk: B4 + 'police.jpg', claim: 1, pill: 'by the ADC' }),
        art('b31kdt', 30, 2, { say: 'The APC says gunmen', hl: 'shot at its', bk: B4 + 'police.jpg', claim: 1, pill: 'by the APC' }),
        art('b31kdt', 30, 3, { say: 'and blames the ADC', hl: "ADC candidate's side", bk: B4 + 'police.jpg', claim: 1, pill: 'by the APC' }),
        art('b31kan', 30, 1, { say: 'On Tuesday in', hl: 'attacked with knives', bk: B1 + 'policeB.jpg', claim: 1, pill: 'by the Tinubu Must Go Movement' }),
        art('b31kan', 30, 2, { say: "We don't know", hl: 'know who sent', bk: B1 + 'policeB.jpg' }),
        art('b31kad', 30, 1, { say: 'And in Kaduna', hl: 'of its billboards', bk: B4 + 'police.jpg', claim: 1, pill: 'by the APC' }),
        art('b31kad', 30, 2, { say: 'The ADC denies', hl: 'denies any part', bk: B4 + 'police.jpg', pill: 'The ADC’s reply' }),
        art('b31arr', 30, 1, { say: "Police say they've", hl: 'arrested fifty-five suspects', bk: B4 + 'police.jpg', pill: 'Kaduna State Police' }),
        ph(B1 + 'tinPeace.jpg', { say: 'President Tinubu told', name: 'Bola Tinubu', role: 'President, APC candidate', head: '“Violence is <span class="y">not democracy.</span>”', credit: 'Photo: Bayo Onanuga, via Punch', h: 900, y: 270, pos: '76% center' }),
      ]),
      nx('1', 'The ballot', 'ADC · Supreme Court · INEC', 'gold', [
        ph(B4 + 'supreme.jpg', { name: 'Supreme Court', role: 'Abuja', head: 'Will Atiku stay <span class="y">on the ballot?</span>', credit: 'Photo: Punch' }),
        art('b31adc', 29, 1, { say: 'The ADC wants', hl: 'the Supreme Court', bk: B1 + 'mark.jpg', pill: 'Filed on 24 December' }),
        art('b31adc', 29, 2, { say: "That ruling didn't", hl: "didn't cancel Atiku's", bk: B9 + 'atikuC.jpg', pill: 'Premium Times read the ruling' }),
        art('b31adc', 29, 3, { say: 'Now the party', hl: "don't touch our", bk: B1 + 'mark.jpg', pill: 'The ADC’s letter to INEC' }),
        art('b31adc', 29, 4, { say: 'As of Monday', hl: "hadn't decided what", bk: B4 + 'inec.jpg' }),
        ph(B9 + 'atikuC.jpg', { say: 'He also asks', name: 'Atiku Abubakar', role: 'ADC candidate', head: 'Why swear them in <span class="y">so late?</span>', credit: 'Photo: Channels', h: 900, y: 270, pos: '56% center' }),
        art('b31com', 30, 1, { say: 'four INEC commissioners', hl: 'eighteen days before', bk: B9 + 'atikuC.jpg', pill: 'Atiku’s question' }),
        ph(B4 + 'inec.jpg', { say: 'The Senate confirmed', name: 'The Senate', head: 'Confirmed them <span class="y">2 December</span>', h: 640, y: 320 }),
        art('b31com', 30, 2, { say: 'And Tinubu told', hl: 'do not work', bk: B1 + 'tinDesk.jpg', pill: 'Tinubu to the commissioners' }),
      ]),
      nx('2', 'Obi’s bank account', 'Peter Obi · Fidelity Bank', 'gold', [
        ph(B1 + 'obiD.jpg', { name: 'Peter Obi', role: 'NDC candidate', head: 'One bank, <span class="y">two answers</span>', credit: 'Photo: Premium Times', h: 900, y: 270, pos: '62% center' }),
        art('b31dec', 30, 1, { say: 'Premium Times says Peter', hl: 'Obi declared a', bk: B1 + 'obiD.jpg', pill: '2006 and 2010 <span>number hidden by us</span>' }),
        art('b31obi', 30, 1, { say: 'that the bank', hl: "it couldn't find", bk: B1 + 'obiD.jpg', pill: 'October <span>number hidden by us</span>' }),
        art('b31obi', 30, 2, { say: 'But this month', hl: 'and confirmed it', bk: B1 + 'obiD.jpg', pill: 'December <span>number hidden by us</span>' }),
        art('b9fid', 28, 1, { say: 'The bank says', hl: 'letter is real', bk: B1 + 'obiD.jpg', pill: 'The bank, on the December letter' }),
        art('b31obi', 30, 3, { say: 'We found no', hl: 'why the two', bk: B1 + 'obiD.jpg', pill: 'No public explanation found' }),
        art('b31obi', 30, 4, { say: 'On Wednesday Obi', hl: 'a smear campaign', bk: B1 + 'obiD.jpg', pill: 'Peter Obi’s reply' }),
        art('b31obi', 30, 5, { say: 'and promised to', hl: 'account for donations', bk: B1 + 'obiD.jpg', pill: 'Peter Obi’s reply' }),
        stack([['b9fid', 28], ['b31obi', 30]], { say: 'Premium Times says questions', bk: B1 + 'obiD.jpg', top: 330, gap: 400, head: 'Questions <span class="y">remain</span>', pill: 'Headlines as published' }),
        ph(B1 + 'obiD.jpg', { say: 'No court has', name: 'Peter Obi', role: 'NDC candidate', head: 'No court <span class="y">has ruled</span>', credit: 'Photo: Premium Times', h: 900, y: 270, pos: '62% center' }),
      ]),
      nx('3', 'The 2027 budget', 'Your money', '', [
        ph(B1 + 'budget.jpg', { name: 'Tuesday 29 December', role: 'National Assembly, Abuja', head: 'A ₦69 trillion <span class="y">plan</span>', credit: 'Photo: Premium Times', pos: '62% center' }),
        bars(FP + 'naira-dollars.jpg', ['For every hundred', 'Planned spending', '₦100', 100], ['the government expects', 'Expected income', '₦59', 59], ['And twenty-eight goes', 'Paying debts', '₦28', 28, 'r'], { y: 335, head: 'For every <span class="y">₦100</span>', pill: 'Our sums, from the proposal', credit: 'Photo: Nairametrics' }),
        art('b31tax', 29, 1, { say: 'He also wants', hl: 'one point two', bk: B1 + 'tinDesk.jpg', pill: 'A proposal, not yet law' }),
        ph(FP + 'market.jpg', { say: 'Right now', head: 'Today it’s <span class="y">₦800,000</span>', pill: 'Tax-free income a year', credit: 'Photo: Nairametrics', pos: '40% center' }),
        art('b31abu', 30, 1, { say: 'The ADC claims', hl: "hasn't implemented any", bk: B1 + 'budget.jpg', claim: 1, pill: 'by the ADC campaign' }),
        ph(B1 + 'budget.jpg', { say: 'And this one', xl: 1, head: 'Only a <span class="y">proposal</span>', pill: 'Lawmakers must still pass it', credit: 'Photo: Premium Times', pos: '20% center' }),
      ]),
      nx('4', 'Cheaper petrol', 'Two opposite plans', 'gold', [
        ph(FP + 'nozzle.jpg', { head: 'Subsidy: <span class="y">yes or no?</span>', credit: 'Photo: Nairametrics' }),
        ph(B9 + 'atikuV.jpg', { say: 'In Kano Atiku', name: 'Atiku Abubakar', role: 'ADC candidate', head: 'Bring it <span class="y">back</span>', credit: 'Photo: Vanguard', h: 900, y: 270, pos: '48% center' }),
        art('b31kat', 30, 1, { say: 'to bring the', hl: 'the subsidy back', bk: B9 + 'atikuV.jpg', pill: 'Atiku Abubakar, ADC' }),
        ph(B1 + 'adeb.jpg', { say: "In Lagos Adebayo's", name: 'Adewole Adebayo', role: 'SDP candidate', head: 'No <span class="y">subsidy</span>', credit: 'Photo: Punch', h: 900, y: 270, pos: '62% center' }),
        art('b31sdp', 29, 1, { say: 'called subsidy a', hl: 'subsidy a scam', bk: B1 + 'adeb.jpg', pill: 'Usman Bugaje, SDP running mate' }),
        art('b31sdp', 29, 2, { say: 'He says working', hl: 'working refineries would', bk: B1 + 'adeb.jpg', pill: 'Usman Bugaje, SDP running mate' }),
        art('b31sdp', 29, 3, { say: 'and the SDP', hl: 'two hundred naira', bk: B1 + 'adeb.jpg', pill: 'The SDP campaign' }),
        bands([[B9 + 'atikuV.jpg', 'Atiku', '48% 30%'], [B1 + 'adeb.jpg', 'Adebayo', '62% 30%']], { say: 'The reports we', h: 890, pill: 'No cost given for either plan', credit: 'Photos: Vanguard, Punch' }),
        ph(FP + 'pump.jpg', { say: 'So ask them', xl: 1, head: 'Who <span class="y">pays?</span>' }),
      ]),
      nx('!', 'Your move', 'INEC voter cards', 'gold', [
        ph(B4 + 'pvc.jpg', { head: 'Got your <span class="y">voter card?</span>', credit: 'Photo: Daily Trust' }),
        art('b31ext', 30, 1, { say: 'INEC has just', hl: 'one more week', bk: B4 + 'inec.jpg', pill: 'INEC’s statement, 30 December' }),
        foot('hourglass', 300, 0, 1, { say: 'The new last', xl: 1, head: 'New last day: <span class="y">Thu 7 Jan</span>', credit: 'Footage: Mixkit' }),
        ph(B4 + 'inec.jpg', { say: 'Go yourself', name: 'Go yourself', head: 'Your INEC <span class="y">local govt office</span>', h: 640, y: 320 }),
        art('b31not', 30, 1, { say: 'Voting starts at', hl: 'eight thirty in', bk: B7 + 'boxes.jpg', pill: 'INEC’s notice of poll' }),
        ph(B4 + 'pvc.jpg', { say: 'No card no', xl: 1, head: 'No card, <span class="y">no vote</span>', credit: 'Photo: Daily Trust', pos: '30% center' }),
      ]),
      nx('?', 'Your turn', 'Comment the number', '', [
        `<div class="shot">${nxBk(B7 + 'boxes.jpg')}${[['★', 'red', 'Campaign violence', B1 + 'policeB.jpg', '30% 40%'], ['1', 'gold', 'The ballot', B4 + 'supreme.jpg', '50% 30%'], ['2', 'gold', 'Obi’s bank account', B1 + 'obiD.jpg', '62% 32%'], ['3', '', 'The budget', B1 + 'budget.jpg', '40% 60%'], ['4', 'gold', 'Cheaper petrol', FP + 'nozzle.jpg', '40% 50%']].map(([n, c, t, i, pos], j) => `<div class="pick" data-in="${j % 2 ? 'right' : 'left'}" data-i="${j}" style="top:${322 + j * 192}px;height:192px"><img src="${i}" alt="" style="position:absolute;top:0;right:0;width:660px;object-position:${pos};-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%);mask-image:linear-gradient(90deg,transparent,#000 38%)"><div><span class="nb-num ${c}">${n}</span>${t}</div></div>`).join('')}</div>`,
      ]),
      sources([
        '<b>The Sun</b>, 30 Dec 2026: Peace Committee figures; Tinubu’s reply · <b>Punch</b>, 29 & 30 Dec: Kogi police statement; the ADC on the budget; SDP on petrol; INEC’s notice of poll; the new voter card deadline',
        '<b>Daily Trust</b>, 30 Dec: both parties on Kogi; Kaduna billboards and arrests; the INEC commissioners · <b>New Telegraph</b>, 30 Dec: the Kano attack',
        '<b>Premium Times</b>, 29 & 30 Dec: the ADC’s appeal; Obi’s statement and the bank’s two letters; the 2027 budget and tax plan; Atiku in Kano · <b>TheNiche</b>, 28 Dec: the bank’s confirmation',
        'Per ₦100: ₦41.03tn income and ₦19.5tn debt payments out of ₦69.38tn · Articles are shown as published, highlights are ours, bank account numbers hidden by us',
      ]),
    ],
  });
  window.NARRATION['news-2026-12-31'] = [
    ["serious", "Twenty-three people killed in campaign violence. A sixty-nine trillion naira budget. And Atiku's party goes to the Supreme Court. Here's what happened in the last forty-eight hours."],
    ["serious", "First, the violence. The National Peace Committee says this campaign has already cost twenty-three lives. It counts two hundred and fifty-eight breaches of the peace deal since August, and says it's not just one party. On Monday, an ADC member was shot dead in Koton Karfe, Kogi State. Police say seven others were hurt. The ADC blames APC supporters. The APC says gunmen shot at its convoy, and blames the ADC candidate's side. On Tuesday in Kano, people waiting for Atiku say they were attacked with knives. We don't know who sent the attackers. And in Kaduna, the APC says a hundred and thirty-one of its billboards were destroyed around Atiku's rally. The ADC denies any part in it. Police say they've arrested fifty-five suspects. President Tinubu told the committee: violence is not democracy."],
    ["serious", "Number one. The ballot. The ADC wants the Supreme Court to overturn last week's ruling against its leaders. That ruling didn't cancel Atiku's nomination. But it didn't confirm it either. Now the party is warning INEC: don't touch our candidates. As of Monday, INEC hadn't decided what the ruling means for Atiku. He also asks why President Tinubu swore in four INEC commissioners eighteen days before the vote. The Senate confirmed them on December second. And Tinubu told them: you do not work for any party or any candidate, not even for me."],
    ["serious", "Number two. Obi's bank account. Premium Times says Peter Obi declared a Fidelity Bank account that the bank told the EFCC it couldn't find. But this month, the same bank wrote to Obi and confirmed it. The bank says that letter is real. We found no public explanation of why the two don't match. On Wednesday, Obi called it a smear campaign, and promised to account for donations people are sending to that account. Premium Times says questions remain. No court has ruled on it."],
    ["serious", "Number three. The budget. President Tinubu wants to spend sixty-nine trillion naira in twenty twenty-seven. For every hundred naira he plans to spend, the government expects to earn only fifty-nine. And twenty-eight goes to paying debts. He also wants you to pay no tax on your first one point two million naira a year. Right now, it's eight hundred thousand. The ADC claims he hasn't implemented any budget in three years. And this one is only a proposal. Lawmakers still have to pass it."],
    ["serious", "Number four. Cheaper petrol. Two opposite plans. In Kano, Atiku promised to bring the subsidy back. In Lagos, Adebayo's running mate called subsidy a scam. He says working refineries would make petrol cheap, and the SDP promises two hundred naira a litre. The reports we read give no cost for either plan. So ask them both: who pays?"],
    ["serious", "Your move. INEC has just given you one more week to collect your voter card. The new last day is Thursday, January seventh. Go yourself, to your INEC local government office. Voting starts at eight thirty in the morning, on Saturday, January sixteenth. No card, no vote."],
    ["fired", "Your turn. The violence, the ballot, the bank account, the budget, or petrol? Which one matters most to you? Comment the number."],
    ["calm", "The sources are on screen."],
  ];
}
/* </b31> */
/* <rk0101> */
/* ---------------- Naija Decides Rank, all 18 (Fri 1 Jan, 19:00 WAT). Data: rank snapshot of 31 Dec 2026 10:49 UTC vs 25 Dec 00:18 UTC (last rank video). Nine sources, most possible 600. Not a poll, not a forecast. ---------------- */
{
  const RK01 = { // photo: [place, name, party, points, places moved since 25 Dec]; '=' marks a tie
    obi: [1, 'Peter Obi', 'NDC', 501.9, 0], tinubu: [2, 'Bola Tinubu', 'APC', 454.4, 0], atiku: [3, 'Atiku Abubakar', 'ADC', 425.3, 0],
    makinde: [4, 'Seyi Makinde', 'APM', 42.5, 0], onor: [5, 'Sandy Onor', 'PDP', 10.7, 0], sowore: [6, 'Omoyele Sowore', 'AAC', 5.3, 1],
    duke: [7, 'Donald Duke', 'PRP', 5.0, -1], adebayo: [8, 'Adewole Adebayo', 'SDP', 4.8, 0], nwanyanwu: [9, 'Daniel Nwanyanwu', 'ZLP', 1.3, 3],
    'omo-aje': [10, 'Rufai Omo-Aje', 'AA', 1.1, 0], abbas: [11, 'Aliyu Abbas-Bin', 'ADP', 0.8, -2], adenuga: [12, 'Sunday Adenuga', 'BP', 0.6, 4],
    agada: ['=13', 'Peter Agada', 'YPP', 0.4, -2], kyusuf: ['=13', 'Kabiru Yusuf', 'APP', 0.4, 2],
    adebisi: ['=15', 'Moses Adebisi', 'DLA', 0.1, 3], nkem: ['=15', 'Nkem Okereke', 'NRM', 0.1, 2], okereke: ['=15', 'Sunday Okereke', 'LP', 0.1, -1], okwori: ['=15', 'Ada Okwori', 'NDP', 0.1, -2] };
  const row = (list, o) => rkRows(list, o, RK01), top = (k, img, say, pts, credit, pos) => rkTop(k, img, say, pts, credit, pos, RK01, 600);
  xPush('rank-2027-01-01', 'The Naija Decides Rank: first in 5 of 9, still second? (1 Jan)',
    "One candidate comes first in 5 of our 9 sources, and still isn't number one. 🇳🇬 Here's why, and where all 18 stand as of 31 Dec:\n\n1️⃣ Peter Obi (NDC) 501.9 of 600\n2️⃣ Bola Tinubu (APC) 454.4\n3️⃣ Atiku Abubakar (ADC) 425.3\n4. Makinde (APM)\n5. Onor (PDP)\n6. Sowore (AAC) ⬆️1\n7. Duke (PRP) ⬇️1\n8. Adebayo (SDP)\n9. Nwanyanwu (ZLP)\n10. Omo-Aje (AA)\n11. Abbas-Bin (ADP)\n12. Adenuga (BP)\n=13. Agada (YPP), Yusuf (APP)\n=15. Adebisi (DLA), Nkem Okereke (NRM), Sunday Okereke (LP), Okwori (NDP)\n\nWhy? 3 voter surveys count in full. 2 online polls, 3 projections and news coverage count half. If all 9 counted the same: Tinubu 745, Obi 737, Atiku 679 of 900.\n\n⚠️ Not a poll. Not a forecast.\n\n🗳️ New last day to collect your PVC: Thursday 7 January.\n\nShould every source count the same? 👇 Live rank: link in bio.\n\nSources: SBM Intelligence, Harmattan Intelligence, 774 Elections, Oxford-Metro, \"Tinubu Must Go\" online poll (partisan), Politico.ng, Strata-AF, Dataphyte, Google News. #Nigeria2027 #NigeriaDecides2027 #Election #PVC #INEC",
    [
      nx('', '', '', '', [
        bands([['site/news/n739.jpg', 'Atiku?', 'center 44%'], ['site/news/n628.jpg', 'Obi?', '50% 24%'], ['site/news/n765.jpg', 'Tinubu?', 'center 26%']], { h: 960, credit: 'Photos: Vanguard, Premium Times, Daily Post' }),
        f18({ say: "Here's why", head: 'Here’s <span class="y">why</span>', pill: 'All 18 · as of 31 Dec' }),
      ], { html: '<div class="rk-hook" data-in="up">Leads 5 of 9. <span class="y">Still 2nd?</span></div>' }),
      nx('9', 'Who each source puts first', 'Nine sources, three names', '', [
        rkSrc([['Two voter surveys', '2 voter surveys', 'SBM · Harmattan', ['obi']], ['The largest survey', '774 Elections survey', '12,799 people', ['tinubu']], ['two projections', '2 projections', 'Strata-AF · Dataphyte', ['tinubu']], ['the news count', 'News coverage', 'Attention, not support', ['tinubu']], ['one online poll', 'Oxford-Metro poll', 'Online, open to all', ['tinubu']], ['Another online poll', '“Tinubu Must Go” poll', 'Partisan · Tinubu not an option', ['atiku']], ['one map', 'Politico.ng map', 'States projected', ['atiku', 'obi', 'tinubu']]]),
      ]),
      nx('×½', 'They don’t all count the same', 'How the rank adds up', 'gold', [
        steps('assets/footage/abuja/0200.jpg', [['Surveys interview', '×1', '3 voter surveys', 'SBM Intelligence · Harmattan · 774 Elections'], ['Online polls', '×½', '2 online polls', 'Oxford-Metro · “Tinubu Must Go” (partisan)', 1], ['projections', '×½', '3 projections', 'Politico.ng map · Strata-AF · Dataphyte', 1], ['news coverage', '×½', 'News coverage', 'Attention, not support', 1]], { head: '', pill: 'Most possible: 600 points' }),
        bars('assets/footage/lagos/0400.jpg', ['Tinubu would', 'Bola Tinubu', '745', 82.8], ['then Obi', 'Peter Obi', '737', 81.9], ['then Atiku', 'Atiku Abubakar', '679', 75.4], { say: 'If all nine', head: 'If all 9 <span class="y">counted the same</span>', pill: 'Points out of 900', y: 335 }),
      ]),
      nx('1–3', 'The top three', 'Points out of 600 · as of 31 Dec', '', [
        top('obi', 'site/news/n709.jpg', 'First', 'five hundred and two', 'Premium Times', '66% center'),
        top('tinubu', 'site/news/n804.jpg', 'Second', 'four hundred and fifty-four', 'Punch', '38% center'),
        top('atiku', 'site/news/n732.jpg', 'Third', 'four hundred and twenty-five', 'Vanguard', '50% center'),
      ]),
      nx('4+', '4th to 8th', '▲▼ places since 25 December', '', [
        row([['makinde', 'Makinde'], ['onor', 'Onor'], ['sowore', 'Sowore'], ['duke', 'Duke'], ['adebayo', 'Adebayo']]),
      ]),
      nx('9+', '9th to 18th: all under 1.5 points', '▲▼ places since 25 December · “=” means tied', '', [
        rkFaces(['abbas', 'adebisi', 'adenuga', 'agada', 'kyusuf', 'nkem', 'nwanyanwu', 'okereke', 'okwori', 'omo-aje'], 5, { head: 'Points from <span class="y">news coverage only</span>', pill: 'No poll or projection here gives them a number' }),
        row([['nwanyanwu', 'Nwanyanwu'], ['omo-aje', 'Omo-Aje'], ['abbas', 'Abbas-Bin'], ['adenuga', 'Adenuga'], ['agada', 'Agada']], { say: 'Nwanyanwu' }),
        row([['kyusuf', 'Yusuf'], ['adebisi', 'Adebisi'], ['nkem', 'Nkem Okereke'], ['okereke', 'Sunday Okereke'], ['okwori', 'Okwori']], { say: 'Yusuf' }),
      ]),
      nx('✓', 'You decide', 'Not a poll, a forecast or a rank', 'gold', [
        foot('dawn', 360, 0, .8, { xl: 1, head: '15 days. <span class="y">You decide</span>', pill: 'Not a poll · Not a forecast', credit: 'Footage: Mixkit' }),
        ph('assets/b48/pvc.jpg', { say: 'Collect your', head: 'Get your PVC by <span class="y">Thursday 7 Jan</span>', pill: 'INEC LGA offices · Not on public holidays' }),
        f18({ say: 'So should', head: 'Should every source <span class="y">count the same?</span>', pill: 'Tell us 👇 · Live rank: link in bio' }),
      ]),
      sources([
        '<b>Naija Decides Rank</b> snapshots of 31 Dec and 25 Dec 2026: total of weighted points, most possible 600. Dataphyte is new, so points are not comparable with last week’s 550',
        '<b>Surveys (×1):</b> SBM Intelligence, Wave 3 (Dec 2026; 1,135 voters, 14 states); Harmattan Intelligence, Wave 2 (30 Nov 2026; 1,000 voters, 12 states); 774 Elections (Nov 2026 fieldwork; 12,799 adults, all states + FCT)',
        '<b>Online polls (×½):</b> Oxford-Metro National Trust Poll (closed 7 Sep 2026); “Tinubu Must Go” online poll (24–25 Sep 2026, run by an anti-Tinubu group; Tinubu was not an option, so his average from the other polls and projections is used)',
        '<b>Projections (×½):</b> Politico.ng December map (15 Dec 2026); Strata-AF model (run of 30 Dec 2026); Dataphyte model (29 Dec 2026)',
        '<b>News coverage (×½):</b> stories per candidate on Google News Nigeria, 24–30 Dec 2026. Attention, not support',
        '<b>PVC deadline:</b> INEC statement of 30 Dec 2026 (Punch, Premium Times) · Photos: credited on screen; portraits from campaigns and news outlets · Footage: Mixkit',
      ]),
    ], [
      ['urgent',  "One candidate comes first in five of our nine sources, and still isn't number one. Here's why."],
      ['serious', "Two voter surveys put Peter Obi first. The largest survey picks Bola Tinubu. So do two projections, the news count, and one online poll. Another online poll, by a group against Tinubu, picks Atiku Abubakar. And one map is a three-way tie."],
      ['serious', "But they don't count the same. Surveys interview voters, so they count in full. Online polls, projections and news coverage count half. If all nine counted the same, Tinubu would be just ahead, then Obi, then Atiku."],
      ['serious', "So here's the rank. First, Peter Obi, with five hundred and two points out of six hundred. Second, President Tinubu, with four hundred and fifty-four. Third, Atiku, with four hundred and twenty-five."],
      ['serious', "Since last week, Makinde is still fourth, and Onor fifth. Sowore climbs to sixth, just past Duke. Adebayo stays eighth."],
      ['serious', "The other ten are all under one and a half points. No poll or projection here gives them a number, so their points come only from the news. Nwanyanwu, Omo-Aje, Abbas-Bin, Adenuga, Agada, Yusuf, Adebisi, Nkem Okereke, Sunday Okereke, and Okwori."],
      ['fired',   "It's not a poll or a forecast. You decide, in fifteen days. Collect your voter card by Thursday, January seventh. So should every source count the same? Tell us."],
    ]);
}
/* </rk0101> */
/* <b102> */
/* ---------------- Brief #10: the last 48 hours, 31 December to 1 January (Sat 2 Jan) ---------------- */
{
  const B2 = 'assets/b102/', B7 = 'assets/b27/', JAN1 = '1 January 2027', MIC = 'assets/footage/mic/0090.jpg', MX = { credit: 'Footage: Mixkit' };
  window.VIDEOS.push({
    id: 'news-2027-01-02',
    voice: 'eleven',
    title: 'The last 48 hours · Brief #10',
    caption: "Two weeks to the vote, and the presidential debates are cancelled. Here's what happened in the last 48 hours. 🇳🇬\n\n1️⃣ The debates: they were planned for 5 and 9 January in Abuja. The Nigerian Elections Debate Group says the main candidates withdrew or didn't take part. The reports don't name them. It will now publish a yearly scorecard of who turns up to debate.\n2️⃣ New Year messages: Adebayo, Obi and Tinubu all told you not to sell your vote. Tinubu says Nigeria has entered a golden era. Atiku's campaign says \"hope has been replaced with hunger, and joy with fear\". Makinde says he's in the race to win.\n3️⃣ Gombe: Hafiz Mohammad Sani, 25, died after an attack around a PDP rally in Dadin-Kowa. Police have arrested four suspects and allege they were with the PDP campaign team. They also invited two party officials for questioning. The reports carry no reply from the PDP, and no court has ruled.\n4️⃣ Cuba: Nigeria's UN ambassador, Jimoh Ibrahim, condemned the US airstrikes. The government says he wasn't authorised to, and President Tinubu called him home. Atiku says Tinubu must take responsibility for appointing him.\n❗ You have until Thursday 7 January to collect your voter card. Go yourself: nobody can collect it for you.\n\nWhich one matters most to you? Comment the number 👇\n\nSources: Daily Trust, Daily Post, The Sun, Punch, Tribune, Premium Times (30 Dec 2026 to 1 Jan 2027). Compare all 18 candidates on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaNews #PVC #INEC",
    scenes: [
      nx('', '', '', '', [
        foot('mic', 300, 0, 1, { ...MX, xl: 1, head: 'Debates <span class="y">cancelled</span>' }),
        ph(B2 + 'pol.jpg', { say: 'A young man', xl: 1, head: 'Killed around <span class="y">a rally</span>', credit: 'Photo: Punch' }),
        ph(B2 + 'jim.jpg', { say: "And Nigeria's UN", xl: 1, head: 'UN envoy <span class="y">called home</span>', credit: 'Photo: Premium Times', pos: '52% center' }),
        t48("Here's what happened", 'Thu 31 December to Fri 1 January', ['adeb', 'pol', 'obi', 'jim', 'tin', 'jon', 'atiku', 'unsc', 'mak', 'unit'].map(k => B2 + k + '.jpg')),
      ]),
      nx('1', 'The debates', 'Abuja · 5 and 9 January', 'gold', [
        foot('goldmic', 210, 0, 1, { ...MX, xl: 1, head: 'No debate <span class="y">this time</span>' }),
        art('b10deb', 31, 1, { say: 'They were planned', hl: 'January fifth and', bk: MIC, pill: 'Nigerian Elections Debate Group' }),
        art('b10deb', 31, 2, { say: 'The organisers say', hl: 'the main candidates', bk: MIC, pill: 'Nigerian Elections Debate Group' }),
        foot('mic', 300, 150, 1, { ...MX, say: "The reports don't", xl: 1, head: 'Who pulled out? <span class="y">Not named</span>' }),
        art('b10deb', 31, 3, { say: "Next they'll publish", hl: 'a scorecard of', bk: MIC, pill: 'Nigerian Elections Debate Group' }),
        f18({ say: 'So before you', head: 'Compare <span class="y">all 18</span>', pill: 'Naija Decides · link in bio' }),
      ]),
      nx('2', 'New Year messages', 'What they told you', '', [
        bands([[B2 + 'adeb.jpg', 'Adebayo', '60% 22%'], [B2 + 'obi.jpg', 'Obi', '50% 42%'], [B2 + 'tin.jpg', 'Tinubu', '48% 22%']], { h: 890, pill: 'All three: don’t sell your vote', credit: 'Photos: Tribune, TVC News, The Sun' }),
        art('b10obi', JAN1, 1, { say: 'Obi says do', hl: 'four years of', bk: B2 + 'obi.jpg', pill: 'Peter Obi, NDC' }),
        art('b10tin', JAN1, 1, { say: 'Tinubu says do', hl: 'buy your vote', bk: B2 + 'tin.jpg', pill: 'Bola Tinubu, APC' }),
        art('b10new', JAN1, 2, { say: 'He also says', hl: 'a golden era', bk: B2 + 'tin.jpg', claim: 1, pill: 'by President Tinubu' }),
        art('b10new', JAN1, 1, { say: "Atiku's campaign says", hl: 'replaced with hunger', bk: B2 + 'atiku.jpg', claim: 1, pill: 'by the ADC campaign' }),
        ph(B2 + 'mak.jpg', { say: 'And Makinde says', name: 'Seyi Makinde', role: 'APM candidate', head: 'Not <span class="y">pulling out</span>', credit: 'Photo: Premium Times', h: 900, y: 270, pos: '52% center' }),
        art('b10mak', JAN1, 1, { say: 'I am in', hl: 'this race to', bk: B2 + 'mak.jpg', pill: 'Seyi Makinde, APM' }),
      ]),
      nx('3', 'Gombe', 'Dadin-Kowa · Tuesday night', 'red', [
        ph(B2 + 'gombe.jpg', { head: 'Hafiz was <span class="y">25</span>', credit: 'Map: Daily Trust', h: 900, y: 270, pos: '63% center' }),
        art('b10gom', 31, 1, { say: 'Police say he', hl: 'attacked around a', bk: B2 + 'pol.jpg', pill: 'Gombe State Police' }),
        art('b10gom', 31, 3, { say: 'Four suspects have', hl: 'Four suspects have', bk: B2 + 'pol.jpg', pill: 'Gombe State Police' }),
        art('b10pun', JAN1, 2, { say: 'Police allege they', hl: 'the PDP campaign', bk: B2 + 'pol.jpg', claim: 1, pill: 'by the police, not proven in court' }),
        ph(B2 + 'pol.jpg', { say: 'The reports carry', head: 'No PDP reply <span class="y">in the reports</span>', credit: 'Photo: Punch', pos: '40% center' }),
        ph(B2 + 'jon.jpg', { say: "Former president Jonathan's", name: 'Goodluck Jonathan', role: 'Former president', head: 'His message to <span class="y">every party</span>', credit: 'Photo: Punch', h: 900, y: 270, pos: '50% center' }),
        art('b10jon', 31, 1, { say: 'no election win', hl: 'worth a life', bk: B2 + 'jon.jpg', pill: 'Goodluck Jonathan' }),
      ]),
      nx('4', 'Cuba', 'Nigeria at the UN', 'gold', [
        ph(B2 + 'cuba.jpg', { name: 'UK protest', role: 'against the US strikes', head: 'US strikes <span class="y">on Cuba</span>', credit: 'Photo: via Premium Times', h: 900, y: 270, pos: '58% center' }),
        ph(B2 + 'jim.jpg', { say: "Nigeria's UN ambassador", name: 'Jimoh Ibrahim', role: 'Nigeria’s UN ambassador', head: 'He <span class="y">spoke out</span>', credit: 'Photo: Premium Times', h: 860, y: 270, pos: '52% center' }),
        art('b10cub', 31, 1, { say: 'condemned the attack', hl: 'condemned the attack', bk: B2 + 'unsc.jpg' }),
        art('b10un', JAN1, 2, { say: 'The government says', hl: 'nobody authorised that', bk: B2 + 'unsc.jpg', pill: 'The information minister' }),
        art('b10cub', 31, 2, { say: 'and President Tinubu', hl: 'called him home', bk: B2 + 'unsc.jpg' }),
        ph(B2 + 'unsc.jpg', { say: "Nigeria's foreign ministry", name: 'UN Security Council', role: 'New York', head: 'Official line: <span class="y">dialogue</span>', credit: 'Photo: via Premium Times', h: 900, y: 270 }),
      ]),
      nx('!', 'Your move', 'INEC voter cards', 'gold', [
        ph(B4 + 'pvc.jpg', { head: 'Got your <span class="y">voter card?</span>', credit: 'Photo: Daily Trust' }),
        art('b10ext', 30, 1, { say: 'You have until', hl: 'Thursday January seventh', bk: B4 + 'inec.jpg', pill: 'INEC’s statement, 30 December' }),
        ph(B2 + 'unit.jpg', { say: 'No card no', xl: 1, head: 'No card, <span class="y">no vote</span>', credit: 'Photo: Daily Trust', pos: '38% center' }),
      ]),
      nx('?', 'Your turn', 'Comment the number', '', [
        `<div class="shot">${nxBk(B7 + 'boxes.jpg')}${[['1', 'gold', 'The debates', 'assets/footage/goldmic/0001.jpg', '50% 30%'], ['2', '', 'The messages', B2 + 'tin.jpg', '48% 22%'], ['3', 'red', 'Gombe', B2 + 'pol.jpg', '40% 42%'], ['4', 'gold', 'Cuba', B2 + 'unsc.jpg', '50% 40%']].map(([n, c, t, i, pos], j) => `<div class="pick" data-in="${j % 2 ? 'right' : 'left'}" data-i="${j}" style="top:${322 + j * 236}px;height:236px"><img src="${i}" alt="" style="position:absolute;top:0;right:0;width:660px;object-position:${pos};-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%);mask-image:linear-gradient(90deg,transparent,#000 38%)"><div><span class="nb-num ${c}">${n}</span>${t}</div></div>`).join('')}</div>`,
      ]),
      sources([
        '<b>Daily Trust</b>, 31 Dec & 1 Jan: the debates; the police on Gombe; the ADC and Tinubu messages; the UN ambassador · <b>Daily Post</b>, 31 Dec: the debates',
        '<b>The Sun</b>, 1 Jan: Tinubu’s message · <b>Punch</b>, 30 Dec to 1 Jan: Obi’s and Jonathan’s messages; the police on Gombe; the recall; the voter card deadline',
        '<b>Tribune</b>, 31 Dec & 1 Jan: Adebayo’s and Makinde’s messages · <b>Premium Times</b>, 31 Dec: the UN ambassador and the foreign ministry',
        'Messages shown are the ones we found from five of the 18 candidates or their campaigns · Articles are shown as published, highlights are ours',
      ]),
    ],
  });
  window.NARRATION['news-2027-01-02'] = [
    ["serious", "Two weeks to the vote, and the presidential debates are cancelled. A young man is killed around a campaign rally. And Nigeria's UN ambassador is ordered home. Here's what happened in the last forty-eight hours."],
    ["serious", "Number one. The debates. They were planned for January fifth and ninth, in Abuja. The organisers say the main candidates withdrew, or didn't take part. The reports don't say who. Next, they'll publish a scorecard of who turns up to debate. So before you vote, compare all eighteen yourself."],
    ["serious", "Number two. The New Year messages. Adebayo, Obi and Tinubu agree on one thing: don't sell your vote. Obi says: do not exchange four years of your life for a single day's inducement. Tinubu says: do not let anyone buy your vote, steal your vote, or scare you away from voting. He also says Nigeria has entered a golden era. Atiku's campaign says hope has been replaced with hunger, and joy with fear. And Makinde says he's not pulling out. I am in this race to win."],
    ["serious", "Number three. Gombe. Hafiz Mohammad Sani was twenty-five. Police say he was attacked around a PDP rally in Dadin-Kowa on Tuesday night, and died in hospital. Four suspects have been arrested. Police allege they were with the PDP campaign team. The reports carry no reply from the PDP. Former president Jonathan's New Year message: no election win is worth a life."],
    ["serious", "Number four. Cuba. After US airstrikes on Cuba, Nigeria's UN ambassador, Jimoh Ibrahim, condemned the attack. The government says nobody authorised that, and President Tinubu called him home. Nigeria's foreign ministry had asked for dialogue instead."],
    ["serious", "Your move. You have until Thursday, January seventh, to collect your voter card. No card, no vote."],
    ["fired", "Your turn. The debates, the messages, Gombe, or Cuba? Which one matters most to you? Comment the number."],
    ["calm", "The sources are on screen."],
  ];
}
/* </b102> */
/* <t103> */
/* ---------------- One wish for Nigeria in 2027: NOIPolls' end-of-year poll + first-time voters (Sun 3 Jan) ---------------- */
{
  const T3 = 'assets/t103/', MX = { credit: 'Footage: Mixkit' }, NOI = 'NOIPolls · 1,000 adults';
  xPush('trend-2027-01-03', 'One wish for Nigeria in 2027',
    "You get ONE wish for Nigeria in 2027. What is it? 🌠🇳🇬\n\nNOIPolls asked 1,000 adults what the government should focus on in 2027. People could pick more than one:\n\n1️⃣ Security: 53%\n2️⃣ Fuel prices and petroleum: 47%\n3️⃣ Education: 31%\n4️⃣ Health care: 28%\n5️⃣ Food and the cost of living: 26%\n\nJobs got just 8%. Surprised?\n\nAnd 2026? 53% said it was worse than 2025, and 38% said it was better. On education and health care, more people said things got better than worse.\n\nWas your wish on the list? Tell us 👇\n\nPhone poll, week of 7 December 2026, margin of error ±4.65%. It asked about issues, not who people will vote for. Sources: NOIPolls, Daily Trust (2 Jan 2027). See what all 18 candidates plan on Naija Decides: link in bio. #Nigeria2027 #NigeriaDecides2027 #NaijaYouth #FirstTimeVoter #PVC",
    [
      nx('', '', '', '', [
        foot('stars', 360, 0, 1, { ...MX, xl: 1, head: 'You get <span class="y">one wish</span>' }),
        foot('dawn', 360, 0, 1, { ...MX, say: 'What is it', xl: 1, head: 'Lock it <span class="y">in 🔒</span>' }),
        ph(T3 + 'market.jpg', { say: 'Because pollsters asked', xl: 1, head: 'They asked <span class="y">1,000 people</span>', pill: 'NOIPolls · December 2026', credit: 'Photo: Peoples Gazette' }),
      ]),
      nx('%', 'The countdown', NOI, 'gold', [
        ph(T3 + 'tomato.jpg', { xl: 1, head: 'Food &amp; living costs <span class="y">26%</span>', pill: '#5', credit: 'Photo: Peoples Gazette', pos: '40% center' }),
        ph(T3 + 'hospital.jpg', { say: 'Four health care', xl: 1, head: 'Health care <span class="y">28%</span>', pill: '#4', credit: 'Photo: Premium Times', pos: '52% center' }),
        ph(T3 + 'class.jpg', { say: 'Three education', xl: 1, head: 'Education <span class="y">31%</span>', pill: '#3', credit: 'Photo: Daily Trust', pos: '55% center' }),
      ]),
      nx('%', 'The top two', NOI, 'red', [
        ph(T3 + 'queue.jpg', { xl: 1, head: 'Fuel prices <span class="y">47%</span>', pill: '#2', credit: 'Photo: Daily Trust', pos: '60% center' }),
        ph(T3 + 'troops.jpg', { say: 'And number one', xl: 1, head: 'Security <span class="y">53%</span>', pill: '#1', credit: 'Photo: Premium Times', pos: '47% center' }),
        bars(T3 + 'police.jpg', ['People could pick', 'Security', '53%', 100, 'gold'], ['could pick more', 'Fuel prices', '47%', 88.7], ['more than one', 'Education', '31%', 58.5], ['And jobs', 'Jobs', '8%', 15.1, 'gold'], { y: 470, tight: 1, pos: '30% center', credit: 'Photo: Premium Times' }),
      ]),
      nx('↩', 'Looking back', '2026 compared with 2025', '', [
        foot('dawn', 360, 120, 1, { ...MX, xl: 1, head: 'How was <span class="y">your 2026?</span>' }),
        art('t3noi', '21 December 2026', 1, { say: 'Fifty-three percent say', hl: 'say worse than', bk: T3 + 'market.jpg' }),
        bars(T3 + 'class.jpg', ['On schools and', 'Education: got better', '38%', 100, 'gold'], ['schools and health', 'Education: got worse', '33%', 86.8], ['more people saw', 'Health care: got better', '37%', 97.4, 'gold'], ['better than worse', 'Health care: got worse', '31%', 81.6], { y: 470, tight: 1, pos: '55% center', credit: 'Photo: Daily Trust' }),
      ]),
      nx('18', 'First-time voters', 'Voting for the first time', 'gold', [
        ph('site/news/n844.jpg', { xl: 1, head: 'Your <span class="y">first vote</span>', credit: 'Photo: Daily Trust', pos: '62% center', pill: 'Daily Trust asked young voters' }),
        art('t3dt', '2 January 2027', 1, { say: 'He told Daily', hl: 'I want to', bk: 'assets/b102/unit.jpg', pill: 'Daniel Okpanachi, 18' }),
      ]),
      nx('?', 'Your wish', 'Comment it below', 'gold', [
        foot('stars', 360, 180, 1, { ...MX, xl: 1, head: 'Was your wish <span class="y">on the list?</span>', pill: 'Tell us 👇' }),
        f18({ say: 'Then ask every', head: 'Ask <span class="y">all 18</span>', pill: 'Naija Decides · link in bio' }),
      ]),
      sources([
        '<b>NOIPolls</b>, end-of-year poll, 21 Dec 2026: phone interviews with 1,000 adults in all 36 states and the FCT, week of 7 December, margin of error ±4.65%',
        'The poll asked what the government should focus on in 2027. People could name more than one area. It did not ask who they will vote for',
        '<b>Daily Trust</b>, 2 Jan 2027: first-time voters on their hopes and doubts · Photos: credited on screen · Footage: Mixkit',
      ]),
    ], [
      ["fired", "You get one wish for Nigeria in 2027. What is it? Lock it in. Because pollsters asked a thousand people what the government should focus on."],
      ["serious", "Number five: food and the cost of living, twenty-six percent. Four: health care, twenty-eight. Three: education, thirty-one."],
      ["serious", "Two: fuel. Forty-seven percent. And number one: security. Fifty-three percent. People could pick more than one. And jobs? Just eight percent."],
      ["calm", "So how was last year? Fifty-three percent say worse than 2025. Thirty-eight percent say better. On schools and health care, more people saw things get better than worse."],
      ["calm", "And first-time voters? Daniel is eighteen. He told Daily Trust: I want to vote for somebody who can make things better for young people like us."],
      ["fired", "So, was your wish on the list? Comment it below. Then ask every candidate: what's your plan for it?"],
    ]);
}
/* </t103> */
})();

/* Closing promo for the Naija Decides website, added to every video. */
(function(){
  const PROMO = { dur: 6, html: `
    <div class="promo">
      <div class="kicker a" data-a="up">Get the full picture</div>
      <div class="faces18 a" data-a="pop" data-t=".15">${FACES18}</div>
      <div class="brand-v a" data-a="pop" data-t=".45"><span class="flag-v"><i></i><i></i><i></i></span>NAIJA<br>DECIDES</div>
      <div class="feat a" data-a="up" data-t=".9">${['Compare the candidates','Fact-checks with receipts','News brief every 2 days','The live Naija Decides Rank'].map(x => `<span>${x}</span>`).join('')}</div>
      <div class="a" data-a="stamp" data-t="1.6"><span class="linkbio">Link in bio</span></div>
    </div>` };
  window.VIDEOS.forEach(v => v.scenes.push(PROMO));
  Object.keys(window.NARRATION).forEach(id => window.NARRATION[id].push(['fired', 'Want the full facts? Compare the candidates, check the claims, and follow the live rank on Naija Decides. The link is in our bio!']));
})();
