// the worst spot of each city: the game's picture and ours, side by side
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { tris, view } from './client.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), best = JSON.parse(fs.readFileSync(path.join(HERE, 'cities.json'))); const files = [];
for (const [z, s] of Object.entries(best)) {
  const to = [s.o[0] + s.dir[0] * 60, s.o[1], s.o[2] + s.dir[1] * 60]; view(tris(z), s.o, to, path.join(HERE, 'pics', `city-${z}-game.png`), 480, 300);
  try { execFileSync('node', ['q.mjs', '-f', 'look.js', '@' + z, '@' + s.o[0], '@' + (s.o[1] - 5), '@' + s.o[2], '@' + Math.round(to[0]), '@' + Math.round(to[2]), '--shot', `city-${z}.jpg`], { cwd: HERE, env: { ...process.env, QA_SIZE: '480x300' } }); } catch {}
  files.push(`city-${z}-game.png`, `city-${z}.jpg`);
}
try { execFileSync('node', ['../sheet2.mjs', 'cities.jpg', '2', '480', '300', ...files], { cwd: path.join(HERE, 'pics') }); } catch {}
console.log('done', files.length);
