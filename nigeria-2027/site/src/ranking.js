/* ======================= OFFICIAL RANKING DATA =======================
   Updated by the twice-daily update task. To add a new poll: add a category,
   then run `node nigeria-2027/site/build.mjs --snapshot` to record movement. */
const RANK = {
  updated: '2026-12-08T22:44:30.498Z',     // last time the data was checked (WAT)
  changed: '2026-12-08T10:47:19.559Z',     // last time any number changed
  everyHours: 12,
  categories: [
    {id:'sbm', label:'SBM favourability', kind:'Survey', weight:1, date:'May 2026', n:'about 829 people, all six zones', src:'sbm',
      note:'Net favourability (favourable minus unfavourable), −100 to +100.', raw:{obi:58.3, tinubu:-58.5}, fmt:'net', scale:'net'},
    {id:'harmattan', label:'Harmattan Intelligence', kind:'Survey', weight:1, date:'30 Nov 2026 (Wave 2, fieldwork Sep–Nov)', n:'1,000 registered voters, face to face, 12 states (two per zone)', src:'harmattan',
      note:'Share viewing each candidate favourably (weighted). Harmattan calls this a snapshot of the 12 sampled states, not a national estimate or a forecast. Same survey, vote intention: NDC (Obi–Kwankwaso) 47.8%, ADC (Atiku–Amaechi) 21.7%, APC (Tinubu–Shettima) 16.6%, another candidate 3.9%, undecided 6.7%, refused 3.3%. An APC campaign official has criticised its sampling. Wave 1 (June, national telephone poll) is replaced.', raw:{obi:54.6, atiku:40.5, tinubu:15.8}, fmt:'pct'},
    {id:'oxford', label:'Oxford-Metro National Trust Poll', kind:'Open poll', weight:0.5, date:'closed 7 Sep 2026', n:'69,110 approved open responses', src:'oxford',
      note:'Share of responses. Open to anyone, not a random sample.', raw:{tinubu:35.41, obi:33.86, atiku:26.67}, fmt:'pct'},
    {id:'tmg', label:'"Tinubu Must Go" online poll', kind:'Partisan poll', weight:0.5, date:'24–25 Sep 2026', n:'109,799 self-selected', src:'tmg',
      note:'Run by an anti-Tinubu group; Tinubu was not an option.', raw:{atiku:73.6, obi:22.3}, fmt:'pct'},
    {id:'pig', label:'Politico.ng projection', kind:'Analyst projection', weight:0.5, date:'5 Nov 2026 (November map)', n:'states projected to win (of 37)', src:'pig',
      note:'Political Intelligence Group November map of states won if the vote is free and fair (Sept map: Tinubu 20, Atiku 9, Obi 8). Not a poll. Made before the court ruling on Atiku\'s nomination.', raw:{tinubu:13, atiku:11, obi:13}, fmt:'states'},
    {id:'strata', label:'Strata-AF projection', kind:'Analyst projection', weight:0.5, date:'7 Dec 2026 (run of Mon 7 Dec)', n:'projected share of the national vote, 10,000 simulated elections', src:'strata',
      note:'A model, not a poll. It starts from the 2019 and 2023 state results and adjusts them with checked news reports; for Nigeria it does not pull towards polls. Strata-AF rates its own Nigeria confidence Low and its ranges are wide (80% range for Tinubu 23–51%). It reruns several times a day; this is the 7 Dec run. It also lists "Okereke 1.5%" without saying which of the two Okereke candidates, so that figure is left out. Others 8%. Published by Strata Publishing Co; no sponsor or party link disclosed.', raw:{tinubu:36.6, obi:28.4, atiku:21.0, 'seyi-makinde':2.4, 'sandy-ojang-onor':0.9, 'adewole-adebayo':0.4, 'donald-duke':0.4, 'omoyele-sowore':0.1}, fmt:'pct'},
    {id:'momentum', label:'News momentum', kind:'Attention measure', weight:0.5, all:true, date:'2026-12-01 to 2026-12-07', n:'news stories in 7 days (Google News, Nigeria)', src:'momentum',
      note:'How often each candidate was in the news with election words, counted day by day (max 100 a day). Measures attention, good or bad, not support. Refreshed with every rank update.', raw:{'tinubu':691,'atiku':654,'obi':675,'seyi-makinde':163,'donald-duke':120,'sandy-ojang-onor':8,'sunday-chibuzo-okereke':2,'omoyele-sowore':72,'adewole-adebayo':110,'rufai-adekunle-omo-aje':7,'aliyu-abbas-bin':6,'kabiru-yusuf':0,'sunday-adenuga':1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':8,'nkem-esther-okereke':2,'peter-ada-agada':14,'daniel-nwanyanwu':13}, fmt:'count'}
  ],
  // Snapshots of total points, oldest first. Movement arrows compare the last two.
  history: [
    {at:'2026-11-04T12:00:00+01:00', points:{obi:282.9, atiku:227.8, tinubu:189.7}, note:'Launch of the official rank'},
    {at:'2026-11-07T10:45:19.775Z', points:{obi:312.9,tinubu:189.7,atiku:257.5}},
    {at:'2026-11-22T08:54:21.498Z', reset:true, note:'News momentum added; new baseline', points:{obi:349.6,tinubu:239.7,atiku:287.8,'seyi-makinde':12.3,'donald-duke':3,'sandy-ojang-onor':1.4,'sunday-chibuzo-okereke':0.5,'omoyele-sowore':4.4,'adewole-adebayo':4.2,'rufai-adekunle-omo-aje':2.3,'aliyu-abbas-bin':0.2,'kabiru-yusuf':0.1,'sunday-adenuga':0.4,'moses-olusoji-adebisi':0.6,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.2,'peter-ada-agada':1.7,'daniel-nwanyanwu':0.3}},
    {at:'2026-11-23T10:46:50.566Z', points:{obi:345.5,tinubu:239.7,atiku:283.1,'seyi-makinde':10.5,'donald-duke':2.6,'sandy-ojang-onor':1.3,'sunday-chibuzo-okereke':0.3,'omoyele-sowore':3.7,'adewole-adebayo':3.9,'rufai-adekunle-omo-aje':1.8,'aliyu-abbas-bin':0.1,'kabiru-yusuf':0,'sunday-adenuga':0.5,'moses-olusoji-adebisi':0.4,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.1,'peter-ada-agada':1.5,'daniel-nwanyanwu':0.1}},
    {at:'2026-11-24T10:47:05.011Z', points:{obi:348.7,tinubu:239.7,atiku:287.6,'seyi-makinde':11.5,'donald-duke':2.8,'sandy-ojang-onor':1.6,'sunday-chibuzo-okereke':0.5,'omoyele-sowore':4.1,'adewole-adebayo':3.5,'rufai-adekunle-omo-aje':1.4,'aliyu-abbas-bin':0.1,'kabiru-yusuf':0,'sunday-adenuga':0.5,'moses-olusoji-adebisi':0.4,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.3,'peter-ada-agada':1.3,'daniel-nwanyanwu':0.1}},
    {at:'2026-11-25T10:48:17.084Z', points:{obi:351.3,tinubu:239.7,atiku:289.2,'seyi-makinde':11.3,'donald-duke':2.7,'sandy-ojang-onor':1.7,'sunday-chibuzo-okereke':0.3,'omoyele-sowore':4.5,'adewole-adebayo':3.4,'rufai-adekunle-omo-aje':1.6,'aliyu-abbas-bin':0.3,'kabiru-yusuf':0,'sunday-adenuga':0.6,'moses-olusoji-adebisi':0.4,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.3,'peter-ada-agada':1,'daniel-nwanyanwu':0.1}},
    {at:'2026-11-26T10:49:17.160Z', points:{obi:353.9,tinubu:239.7,atiku:289.6,'seyi-makinde':11.5,'donald-duke':2.6,'sandy-ojang-onor':1.9,'sunday-chibuzo-okereke':0.3,'omoyele-sowore':3.6,'adewole-adebayo':3.4,'rufai-adekunle-omo-aje':0.9,'aliyu-abbas-bin':0.5,'kabiru-yusuf':0,'sunday-adenuga':0.5,'moses-olusoji-adebisi':0.4,'ada-elizabeth-fredrick-okwori':0,'nkem-esther-okereke':0.1,'peter-ada-agada':0.6,'daniel-nwanyanwu':0.1}},
    {at:'2026-11-27T10:47:51.357Z', points:{obi:353.9,tinubu:239.7,atiku:292.1,'seyi-makinde':14.8,'donald-duke':2.5,'sandy-ojang-onor':1.6,'sunday-chibuzo-okereke':0.4,'omoyele-sowore':4.4,'adewole-adebayo':3.4,'rufai-adekunle-omo-aje':0.5,'aliyu-abbas-bin':0.4,'kabiru-yusuf':0,'sunday-adenuga':0,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.1,'peter-ada-agada':0.1,'daniel-nwanyanwu':0}},
    {at:'2026-11-28T10:47:54.235Z', points:{obi:353.7,tinubu:239.7,atiku:291.4,'seyi-makinde':15,'donald-duke':2.4,'sandy-ojang-onor':1.6,'sunday-chibuzo-okereke':0.4,'omoyele-sowore':4.8,'adewole-adebayo':3.2,'rufai-adekunle-omo-aje':0.4,'aliyu-abbas-bin':0.3,'kabiru-yusuf':0.1,'sunday-adenuga':0,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.2,'peter-ada-agada':0.2,'daniel-nwanyanwu':0}},
    {at:'2026-11-29T10:47:41.804Z', points:{obi:355.8,tinubu:239.7,atiku:293.6,'seyi-makinde':14,'donald-duke':2.3,'sandy-ojang-onor':1.3,'sunday-chibuzo-okereke':0.6,'omoyele-sowore':4,'adewole-adebayo':3.7,'rufai-adekunle-omo-aje':0.4,'aliyu-abbas-bin':0.3,'kabiru-yusuf':0.1,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.1,'peter-ada-agada':0.3,'daniel-nwanyanwu':0}},
    {at:'2026-11-30T10:47:43.103Z', points:{obi:357.8,tinubu:239.7,atiku:294.7,'seyi-makinde':12.8,'donald-duke':2.5,'sandy-ojang-onor':1.7,'sunday-chibuzo-okereke':0.8,'omoyele-sowore':4.4,'adewole-adebayo':4,'rufai-adekunle-omo-aje':0.4,'aliyu-abbas-bin':0.6,'kabiru-yusuf':0.4,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.1,'peter-ada-agada':0.2,'daniel-nwanyanwu':0.1}},
    {at:'2026-12-01T10:47:51.960Z', points:{obi:356.1,tinubu:239.7,atiku:292.9,'seyi-makinde':10.1,'donald-duke':5.8,'sandy-ojang-onor':1.4,'sunday-chibuzo-okereke':0.8,'omoyele-sowore':4.3,'adewole-adebayo':4.5,'rufai-adekunle-omo-aje':0.7,'aliyu-abbas-bin':0.6,'kabiru-yusuf':0.4,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.1,'peter-ada-agada':0.4,'daniel-nwanyanwu':0.1}},
    {at:'2026-12-02T10:49:15.109Z', points:{obi:353.8,tinubu:239.7,atiku:294.1,'seyi-makinde':14.3,'donald-duke':6.5,'sandy-ojang-onor':1.4,'sunday-chibuzo-okereke':0.8,'omoyele-sowore':3.4,'adewole-adebayo':9.2,'rufai-adekunle-omo-aje':0.9,'aliyu-abbas-bin':0.3,'kabiru-yusuf':0.4,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.1,'peter-ada-agada':1.4,'daniel-nwanyanwu':0.1}},
    {at:'2026-12-03T10:47:38.948Z', points:{obi:356.4,tinubu:239.7,atiku:295,'seyi-makinde':15.5,'donald-duke':7.4,'sandy-ojang-onor':1.2,'sunday-chibuzo-okereke':0.6,'omoyele-sowore':4.3,'adewole-adebayo':10.1,'rufai-adekunle-omo-aje':1,'aliyu-abbas-bin':0.3,'kabiru-yusuf':0.4,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.1,'nkem-esther-okereke':0.3,'peter-ada-agada':1.5,'daniel-nwanyanwu':0.1}},
    {at:'2026-12-04T10:48:49.484Z', points:{obi:361.5,tinubu:239.7,atiku:298,'seyi-makinde':15,'donald-duke':7.7,'sandy-ojang-onor':0.5,'sunday-chibuzo-okereke':0.5,'omoyele-sowore':4.1,'adewole-adebayo':9.9,'rufai-adekunle-omo-aje':1.1,'aliyu-abbas-bin':0.2,'kabiru-yusuf':0.4,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.5,'nkem-esther-okereke':0.4,'peter-ada-agada':1.3,'daniel-nwanyanwu':0.2}},
    {at:'2026-12-05T10:46:54.759Z', points:{obi:361.1,tinubu:239.7,atiku:302,'seyi-makinde':13.8,'donald-duke':6.7,'sandy-ojang-onor':0.4,'sunday-chibuzo-okereke':0.5,'omoyele-sowore':4,'adewole-adebayo':7.9,'rufai-adekunle-omo-aje':1,'aliyu-abbas-bin':0.2,'kabiru-yusuf':0.3,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.5,'nkem-esther-okereke':0.3,'peter-ada-agada':1.6,'daniel-nwanyanwu':0.7}},
    {at:'2026-12-06T10:49:25.490Z', points:{obi:360.8,tinubu:237,atiku:332.6,'seyi-makinde':14,'donald-duke':6.5,'sandy-ojang-onor':0.3,'sunday-chibuzo-okereke':0.4,'omoyele-sowore':3.8,'adewole-adebayo':8.7,'rufai-adekunle-omo-aje':0.9,'aliyu-abbas-bin':0.1,'kabiru-yusuf':0.3,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.4,'nkem-esther-okereke':0.1,'peter-ada-agada':1.3,'daniel-nwanyanwu':1}},
    {at:'2026-12-07T10:47:00.120Z', points:{obi:354.7,tinubu:237,atiku:330.8,'seyi-makinde':13.8,'donald-duke':6.2,'sandy-ojang-onor':0.4,'sunday-chibuzo-okereke':0.2,'omoyele-sowore':4,'adewole-adebayo':7.7,'rufai-adekunle-omo-aje':0.8,'aliyu-abbas-bin':0.1,'kabiru-yusuf':0.1,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.5,'nkem-esther-okereke':0.2,'peter-ada-agada':1.2,'daniel-nwanyanwu':0.9}},
    {at:'2026-12-07T22:56:42.717Z', reset:true, note:'Strata-AF projection added; new baseline', points:{obi:393.5,tinubu:290.6,atiku:354.3,'seyi-makinde':17.1,'sandy-ojang-onor':1.6,'adewole-adebayo':8.2,'donald-duke':6.7,'omoyele-sowore':4.1,'sunday-chibuzo-okereke':0.2,'rufai-adekunle-omo-aje':0.8,'aliyu-abbas-bin':0.1,'kabiru-yusuf':0.1,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.5,'nkem-esther-okereke':0.2,'peter-ada-agada':1.2,'daniel-nwanyanwu':0.9}},
    {at:'2026-12-08T10:47:19.559Z', points:{obi:400.5,tinubu:290.6,atiku:358.5,'seyi-makinde':15.1,'sandy-ojang-onor':1.8,'adewole-adebayo':8.5,'donald-duke':9.2,'omoyele-sowore':5.3,'sunday-chibuzo-okereke':0.1,'rufai-adekunle-omo-aje':0.5,'aliyu-abbas-bin':0.4,'kabiru-yusuf':0,'sunday-adenuga':0.1,'moses-olusoji-adebisi':0,'ada-elizabeth-fredrick-okwori':0.6,'nkem-esther-okereke':0.1,'peter-ada-agada':1,'daniel-nwanyanwu':0.9}}
  ]
};
/* Points: in each category the leader scores 100 and others score in proportion
   (favourability is first moved to 0–100). Each category's points are multiplied by
   its weight. For candidates in 2+ polls, a missing poll is filled with their own poll
   average, and flagged. News momentum (all:true) covers all 18. Total = sum of weighted points. */
function rankPoints(R){
  const ids = new Set(); R.categories.forEach(c => Object.keys(c.raw).forEach(id => ids.add(id)));
  const norm = {};
  R.categories.forEach(c => {
    const v = {}; Object.entries(c.raw).forEach(([id, x]) => v[id] = c.scale === 'net' ? (x + 100) / 2 : x);
    const top = Math.max(...Object.values(v)); norm[c.id] = {}; Object.entries(v).forEach(([id, x]) => norm[c.id][id] = x / top * 100);
  });
  const out = {};
  ids.forEach(id => {
    // Gaps are filled with the candidate's own poll average only if they appear in 2+ poll categories.
    // Candidates who are in no poll get 0 there (not filled), so news attention alone cannot inflate them.
    const polls = R.categories.filter(c => !c.all && norm[c.id][id] != null);
    const avg = polls.reduce((a, c) => a + norm[c.id][id], 0) / (polls.length || 1);
    const canFill = polls.length >= 2;
    const parts = R.categories.map(c => { const has = norm[c.id][id] != null; const filled = !has && canFill && !c.all; const p = (has ? norm[c.id][id] : filled ? avg : 0) * c.weight; return {cat:c.id, pts:Math.round(p * 10) / 10, filled}; });
    out[id] = {total: Math.round(parts.reduce((a, p) => a + p.pts, 0) * 10) / 10, parts};
  });
  return out;
}
const RANK_MAX = () => RANK.categories.reduce((a, c) => a + 100 * c.weight, 0);
