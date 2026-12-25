// Screenshot frames of a video: DURS=scene,durations NODE_PATH=$(npm root -g) node tools/preview.cjs <id> <out-prefix> t1 t2 ...
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [id, out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + path.resolve('/home/user/Hay-Jay/nigeria-2027/studio.html') + '?render=1');
  await p.evaluate(() => window.__ready);
  if (process.env.DURS) await p.evaluate(d => { window.__DURS = d; }, process.env.DURS.split(',').map(Number));
  const dur = await p.evaluate(async id => { window.__build(id, (process_durs => process_durs)(window.__DURS)); await window.__fitted; return window.__duration; }, id);
  const sc = await p.evaluate(() => window.__scenes().map(s => +s.start.toFixed(2)));
  console.log('duration', dur.toFixed(1), 'scene starts', sc.join(' '));
  for (const t of ts) {
    await p.evaluate(async t => { window.__seek(t); if (window.__waitSeq) await window.__waitSeq(); await Promise.all([...document.images].map(i => i.decode?.().catch(() => {}))); }, +t);
    await p.screenshot({ path: `${out}-${t}.png` });
  }
  console.log('errors', errs.length ? errs.join(' | ') : 'none');
  await b.close();
})();
