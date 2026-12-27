// The lake above the waterfall of the Eastern Plains of Karana. In the client the fall is a piece of scenery: behind its edge the ground goes
// straight down again, and the lake at its foot simply runs on underneath, four hundred feet lower. Here the fall has a lake of its own to come from,
// level with its edge, with shores all round; behind it the high ground slopes away to the country outside.
import { G } from './classify.mjs';
const X0 = 2978, Y = 187, Z = 4515, WIDE = 393, LONG = 640; // where the fall begins, how high, the middle of it, half its width; how far back the lake reaches
const wave = (a, b) => Math.sin(a / 83 + b / 131) * .5 + Math.sin(a / 47 - b / 61 + 1.7) * .3 + Math.sin(a / 29 + b / 37 + 4) * .2;
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** feet to the shore: above 0 in the lake */
function inside(x, z) { const t = (x - X0) / LONG, k = ss(0, .25, t), w = WIDE + 30 * k; return (1 - Math.hypot(Math.max(0, t), (z - Z) / w)) * w + wave(x, z) * 30 * k; }
export function mere(s, r) {
  if (s !== 'eastkarana') return r; const { W, H } = r, C = 8; let n = 0, m = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = r.x0 + i * C, z = r.z0 + j * C, o = j * W + i; if (x < X0 - 2 || z < 3500 || z > 5900) continue; if (r.wat[o] < 0) r.wat[o] = -1e6; /* the low lake ends at the foot of the fall */ if (z < 3880 || z > 5190) continue; const old = r.h[o], d = inside(x, z); r.wat[o] = -1e6;
    if (d > 0) { r.h[o] = r.g[o] = r.top[o] = Y - 1.5 - Math.min(26, d * .22); r.wat[o] = Y; r.face[o] = 1; r.cls[o] = G.DIRT; r.rgb[o * 3] = 96; r.rgb[o * 3 + 1] = 90; r.rgb[o * 3 + 2] = 68; n++; continue; }
    const e = -d, out = Math.max(0, e - 150), v = Y + 2 + Math.min(16, e * .13) + wave(x * .7, z * .7) * Math.min(14, e * .08) - out * (.3 + .12 * ss(0, 500, out)) - Math.max(0, 4010 - z) * 1.1 * ss(3640, 3820, x), h = Math.max(old, v);
    if (h < -96) { if (old < -1e5) continue; } if (h > old) { r.h[o] = r.g[o] = r.top[o] = h; r.face[o] = 1; r.cls[o] = G.GRASS; r.rgb[o * 3] = 92; r.rgb[o * 3 + 1] = 100; r.rgb[o * 3 + 2] = 54; m++; } }
  if (process.env.SAY) console.log('the lake above the fall', n, 'land', m); return r; }
