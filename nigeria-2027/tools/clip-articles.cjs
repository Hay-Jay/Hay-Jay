// Capture real news articles for the "highlighted article" shots.
//   node tools/clip-articles.cjs spec.json    spec = { key: { url, q: ["exact words from one paragraph", ...] } }
// Writes assets/art/<key>-h.jpg (headline), <key>-1.jpg ... (the paragraph holding each quote) and adds to assets/art/art.js the
// size of every picture and, line by line, where the quoted words sit in it. The words must match the article exactly, or it fails.
// VH=9000 makes the page tall, for sites whose layout moves with the window height (FactCheckHub).
// Scripts are off, so pages load without ads or pop-ups. A site that refuses the visit is reported, not worked around.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '../assets/art'), spec = JSON.parse(fs.readFileSync(process.argv[2])), js = path.join(dir, 'art.js');
const load = () => { const w = {}; if (fs.existsSync(js)) new Function('window', fs.readFileSync(js, 'utf8'))(w); return w.ART || {}; };
(async () => {
  const b = await chromium.launch(), ART = load(), todo = Object.entries(spec); let bad = 0;
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: +process.env.VH || 1400 }, deviceScaleFactor: 3, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36' });
  await Promise.all([...Array(4)].map(async () => { while (todo.length) {
    const [k, { url, q = [] }] = todo.shift(), p = await c.newPage();
    try {
      const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }); if (r.status() !== 200) throw new Error('status ' + r.status());
      await p.waitForTimeout(1200);
      if (process.env.TOP) await p.screenshot({ path: `${process.env.TOP}/${k}.png` });
      const info = await p.evaluate(qs => {
        document.querySelectorAll('*').forEach(n => { const s = getComputedStyle(n); if (s.position === 'fixed' || s.position === 'sticky') n.style.setProperty('position', 'static', 'important'); });
        const norm = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s/g, ' ');
        const h = [...document.querySelectorAll('h1,.post-title')].find(x => x.innerText.trim().length > 20 && x.getBoundingClientRect().height > 20);
        const box = n => { const r = document.createRange(); r.selectNodeContents(n); const a = [...r.getClientRects()].filter(x => x.width > 2 && x.height > 4); const x0 = Math.min(...a.map(x => x.left)), y0 = Math.min(...a.map(x => x.top)), x1 = Math.max(...a.map(x => x.right)), y1 = Math.max(...a.map(x => x.bottom)); return { x: x0, y: y0 + scrollY, w: x1 - x0, h: y1 - y0 }; };
        const out = { title: h.innerText.trim(), h: box(h), hb: getComputedStyle(h).color, q: [] };
        for (const want of qs) {
          const ps = [...document.querySelectorAll('p')].filter(x => norm(x.textContent).includes(norm(want)) && x.getBoundingClientRect().height > 10);
          const el = ps.sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (!el) { out.q.push(null); continue; }
          const tw = document.createTreeWalker(el, 4), ns = []; let n, s = ''; while ((n = tw.nextNode())) { ns.push([n, s.length]); s += norm(n.data); }
          const a = s.indexOf(norm(want)), z = a + norm(want).length, at = i => { const [m, o] = [...ns].reverse().find(([, o]) => o <= i); return [m, i - o]; };
          const r = document.createRange(); r.setStart(...at(a)); const [en, eo] = at(z - 1); r.setEnd(en, eo + 1);
          const bx = box(el), ln = []; for (const t of r.getClientRects()) { if (t.width < 2) continue; const y = t.top + scrollY, l = ln.find(l => Math.abs(l[1] - y) < 6); if (l) { const x1 = Math.max(l[0] + l[2], t.right); l[0] = Math.min(l[0], t.left); l[2] = x1 - l[0]; l[3] = Math.max(l[3], t.height); } else ln.push([t.left, y, t.width, t.height]); }
          out.q.push({ box: bx, lines: ln });
        }
        return out;
      }, q);
      const P = 10, V = 3, shot = async (bx, f) => { const clip = { x: Math.max(0, bx.x - P), y: Math.max(0, bx.y - V), width: Math.min(360, bx.w + 2 * P), height: bx.h + 2 * V }; await p.screenshot({ path: path.join(dir, f), type: 'jpeg', quality: 90, clip, fullPage: true }); return clip; };
      const rec = { url, title: info.title, q: [] }; let cl = await shot(info.h, `${k}-h.jpg`); rec.h = [Math.round(cl.width * 3), Math.round(cl.height * 3)];
      for (let i = 0; i < q.length; i++) { const z = info.q[i]; if (!z) { console.log('NOT FOUND', k, '|', q[i]); bad = 1; continue; }
        cl = await shot(z.box, `${k}-${i + 1}.jpg`); rec.q.push({ size: [Math.round(cl.width * 3), Math.round(cl.height * 3)], text: q[i], lines: z.lines.map(([x, y, w, h]) => [(x - cl.x) / cl.width, (y - cl.y) / cl.height, w / cl.width, h / cl.height].map(v => +v.toFixed(4))) }); }
      ART[k] = rec; console.log('ok', k, rec.h.join('x'), rec.q.map(x => x.size.join('x') + '/' + x.lines.length).join(' '), '|', info.title.slice(0, 70));
    } catch (e) { console.log('FAIL', k, e.message.slice(0, 120)); bad = 1; } await p.close(); } }));
  fs.writeFileSync(js, 'window.ART = ' + JSON.stringify(ART, null, 1) + ';\n'); await b.close(); process.exit(bad);
})();
