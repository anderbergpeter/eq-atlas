// the way under the pool: every floor, ceiling and water face of the game along z -528, and round the false wall
import { T } from './skyc.mjs';
const hits = (x, z) => { const out = []; for (const t of T) { const [a, b, c] = t.v; const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (!d) continue; const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l3 = 1 - l1 - l2; if (l1 < 0 || l2 < 0 || l3 < 0) continue; const y = l1 * a[1] + l2 * b[1] + l3 * c[1]; if (y > -60 && y < 90) out.push(Math.round(y) + (/water/.test(t.tex) ? 'w' : !t.solid ? 'f' : !t.tex || t.method === 0 ? 'u' : '')); } return [...new Set(out)].sort((p, q) => parseInt(q) - parseInt(p)).join(' '); };
console.log('under the pool, z -528 (w water, f walk-through, u unseen)'); for (let x = 233; x <= 400; x += 12) console.log(' x', x, ':', hits(x, -528.5));
console.log('down from there, x 390'); for (let z = -528; z <= -455; z += 9) console.log(' z', z, ':', hits(390.3, z + .3));
console.log('the left corridor, x 233'); for (let z = -327; z >= -520; z -= 16) console.log(' z', z, ':', hits(233.3, z + .3));
