// Cover for a "last 48 hours" brief, in the green theme: three full-width story photos, the 48 and the dates.
//   node tools/cover48.cjs <id> "<dates>" img1 img2 img3 [pos1 pos2 pos3]
const { chromium } = require('playwright'); const path = require('path');
const [id, dates, ...rest] = process.argv.slice(2), im = rest.slice(0, 3), pos = rest.slice(3), root = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + root + '/studio.html?render=1'); await p.evaluate(() => window.__ready);
  await p.evaluate(([im, pos, dates]) => {
    const s = document.getElementById('scenes'); s.innerHTML = `<section class="scene nx on">
      <div class="band" style="top:236px;height:330px;border-top:8px solid var(--green-hi)"><img src="${im[0]}" style="object-position:${pos[0] || 'center'}"></div>
      <div class="band" style="top:566px;height:410px;right:540px;border-right:4px solid var(--green-hi)"><img src="${im[1]}" style="object-position:${pos[1] || 'center'}"></div>
      <div class="band" style="top:566px;height:410px;left:540px;border-left:4px solid var(--green-hi)"><img src="${im[2]}" style="object-position:${pos[2] || 'center'}"></div>
      <div style="position:absolute;left:60px;top:1006px;font:400 132px/1 Anton;text-transform:uppercase">The last</div>
      <div style="position:absolute;left:52px;top:1140px;display:flex;align-items:flex-end;gap:32px;font:400 196px/1 Anton;text-transform:uppercase">
        <div style="font-size:500px;line-height:.93;color:var(--green-hi);letter-spacing:-.02em;text-shadow:0 0 90px rgba(61,255,154,.35)">48</div>
        <div style="color:var(--gold);padding-bottom:20px">hours</div></div>
      <div style="position:absolute;left:64px;top:1624px;font-size:30px" class="nb-pill">${dates}</div></section>`;
  }, [im, pos, dates]);
  await p.evaluate(() => Promise.all([document.fonts.load('400 100px Anton'), ...[...document.images].map(i => i.decode().catch(() => {}))]));
  await p.screenshot({ path: path.join(root, 'kit/covers', id + '.png') }); await b.close(); console.log('cover', id);
})();
