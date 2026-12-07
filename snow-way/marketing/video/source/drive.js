// Film driver: renders the patched site in virtual time.
// First run: python3 make-film-site.py   (builds site-film.html from the website)
// node drive.js <scripts comma list> <outDir> frames <startF> <endF>
// node drive.js <scripts comma list> <outDir> stills <t1,t2,...>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname;
const [, , scripts, outDir, mode, a, b] = process.argv;
const FPS = 30, W = 1080, H = 1920;
const SHOVEL = path.join(DIR, '../../../logos/final/files/snow-way-mark-shovel.png');
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript(() => { let t = 0; const q = []; window.__vt = { step(ms) { t += ms; const cbs = q.splice(0); cbs.forEach(cb => { try { cb(t) } catch (e) { console.error(e && e.stack || e) } }); } };
    performance.now = () => t; window.requestAnimationFrame = cb => { q.push(cb); return q.length; }; window.cancelAnimationFrame = () => {}; });
  await page.goto('file://' + path.join(DIR, 'site-film.html'));
  await page.evaluate(() => document.fonts.ready);
  for (const s of scripts.split(',')) await page.addScriptTag({ content: fs.readFileSync(path.join(DIR, s), 'utf8').replace(/__SHOVEL__/g, 'file://' + SHOVEL) });
  await page.evaluate(async () => { try { await document.fonts.load('900 100px "Playfair Display"'); await document.fonts.load('italic 600 40px "Playfair Display"'); await document.fonts.load('900 60px Archivo'); } catch (e) {} });
  await page.waitForTimeout(1500);
  const step = t => page.evaluate(t => { window.__filmT = t; window.__vt.step(1000 / 30); }, t);
  const warm = async t => { for (let k = 45; k > 0; k--) await step(Math.max(0, t - k / FPS)); };
  const t0 = Date.now();
  if (mode === 'stills') {
    for (const ts of a.split(',')) { const t = +ts; await warm(t); await step(t); await page.screenshot({ path: path.join(outDir, `t${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 88 }); }
  } else {
    const f0 = +a, f1 = +b; await warm(f0 / FPS);
    for (let f = f0; f < f1; f++) { await step(f / FPS); await page.screenshot({ path: path.join(outDir, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }); }
  }
  console.log(`${mode} ${a}${b ? '-' + b : ''} done in ${((Date.now() - t0) / 1000).toFixed(1)}s`, errs.length ? 'ERRORS: ' + JSON.stringify([...new Set(errs)].slice(0, 5)) : '');
  await br.close();
})();
