// highpass to east karana: the game's picture and ours from the same points along the line
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { tris, view } from './client.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), T = tris('highpass'), files = [];
const shots = [['a', [-135, -883], [-105, -845]], ['b', [-105, -845], [-60, -805]], ['c', [-75, -818], [-105, -845]]];
const floor = (x, z) => { let best = null; for (const [a, b, c] of T) { const den = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); if (Math.abs(den) < 1e-6) continue; const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / den, v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / den; if (u < 0 || v < 0 || u + v > 1) continue; const y = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]); if (y < 25 && y > -40 && (best === null || y > best)) best = y; } return best; };
for (const [n, p, t] of shots) {
  const y = floor(p[0], p[1]); console.log(n, 'game floor', y === null ? 'none' : Math.round(y)); const e = [p[0], (y ?? 0) + 6, p[1]];
  view(T, e, [t[0], e[1], t[1]], path.join(HERE, 'pics', `hp-${n}-game.png`), 480, 300);
  try { execFileSync('node', ['q.mjs', '-f', 'look.js', '@highpass', '@' + p[0], '@' + Math.round((y ?? 0) + 1), '@' + p[1], '@' + t[0], '@' + t[1], '--shot', `hp-${n}.jpg`], { cwd: HERE, env: { ...process.env, QA_SIZE: '480x300' }, stdio: 'inherit' }); } catch {}
  files.push(`hp-${n}-game.png`, `hp-${n}.jpg`);
}
try { execFileSync('node', ['../sheet2.mjs', 'hp.jpg', '2', '480', '300', ...files], { cwd: path.join(HERE, 'pics') }); } catch {}
