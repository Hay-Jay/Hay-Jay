// Refreshes the rank card in the "Meet the 18" profiles (dossier.js) from the site's rank data.
// Movement is measured against the last snapshot that is at least 7 days old.
// Run: node tools/dossier-rank.mjs   then: node render.mjs dossier-<id>
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync('site/src/ranking.js', 'utf8');
const { RANK, rankPoints } = new Function(src + '; return {RANK, rankPoints};')();
const pts = rankPoints(RANK);
const order = o => Object.keys(o).sort((a, b) => o[b] - o[a]);
const now = order(Object.fromEntries(Object.entries(pts).map(([k, v]) => [k, v.total])));
const cut = Date.now() - 7 * 864e5;
const old = [...RANK.history].filter(h => new Date(h.at) <= cut).pop();
const then = order(old.points);
let d = readFileSync('dossier.js', 'utf8');
const meta = {}; // id -> [short name, party], from the list already in the file
for (const m of d.match(/const RANK = \[[\s\S]*?\]\];/)[0].matchAll(/\['([a-z-]+)','([^']+)','([A-Z]+)',\d+\]/g)) meta[m[1]] = [m[2], m[3]];
const missing = now.filter(id => !meta[id]);
if (now.length !== 18 || missing.length) { console.error('expected 18 known candidates; got', now.length, 'unknown:', missing); process.exit(1); }
const rows = now.map(id => `['${id}','${meta[id][0]}','${meta[id][1]}',${then.indexOf(id) + 1}]`);
const lines = []; for (let i = 0; i < rows.length; i += 4) lines.push(rows.slice(i, i + 4).join(','));
const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });
d = d.replace(/const RANK_DATE = '[^']*'/, `const RANK_DATE = '${date}'`)
  .replace(/const RANK = \[[\s\S]*?\]\];/, () => `const RANK = [${lines.join(',\n    ')}];`);
writeFileSync('dossier.js', d);
console.log(date, '| compared with', old.at);
now.forEach((id, i) => console.log(`${i + 1}. ${meta[id][0]} (${meta[id][1]}) ${pts[id].total}  was #${then.indexOf(id) + 1}`));
