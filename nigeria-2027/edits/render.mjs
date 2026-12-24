// Renders the TikTok edits (1080x1920, 30fps).  node render.mjs election tinubu ...   |  node render.mjs all
// --frames 0,40,90 writes PNG checks instead of a video. OUT=folder changes the output folder.
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.env.OUT || path.join(here, 'out'); mkdirSync(out, { recursive: true });
const a = process.argv.slice(2), fi = a.indexOf('--frames'), frames = fi < 0 ? null : a.splice(fi, 2)[1].split(',').map(Number);
const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const open = async id => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error(id, e.message); process.exitCode = 1; });
  await p.goto(pathToFileURL(path.join(here, 'edit.html')).href + `?render=1&id=${id}`); await p.evaluate(() => ready); return p; };
let ids = a; if (a[0] === 'all') { const p = await open('election'); ids = ['election', ...await p.evaluate(() => CANDS.map(c => c.id))]; await p.close(); }
async function one(id) {
  const p = await open(id), total = await p.evaluate(() => TOTAL);
  if (frames) { for (const f of frames) { await p.evaluate(f => seek(f), f); await p.screenshot({ path: path.join(out, `${id}-${String(f).padStart(4, '0')}.png`) }); } return p.close(); }
  const wav = path.join(out, `${id}.wav`); execFileSync('python3', [path.join(here, 'beat.py'), total / 16, id === 'election' ? 8 : 4, wav]);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-i', wav, '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-crf', '21', '-maxrate', '14M', '-bufsize', '28M', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-t', String(total / 30), '-movflags', '+faststart', path.join(out, `${id}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < total; f++) { await p.evaluate(f => seek(f), f); const j = await p.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r, x) => ff.on('close', c => c ? x(new Error('ffmpeg ' + c)) : r())); await p.close(); console.log('done', id);
}
const queue = [...ids]; await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await one(queue.shift()); })); await br.close();
