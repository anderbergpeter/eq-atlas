// Where each of the named stands in the atlas: the spot of its /loc on the floor of its zone, turned towards the open side, and how far one can
// step back in front of it before a wall is in the way. Writes data/named.json: id -> [x, y, z, yaw, room, height, roof over the head or 0, 1 = on a built floor], in the zone's own coordinates.
import fs from 'node:fs'; import path from 'node:path'; import { loadZone } from './zones.mjs'; import { K } from './classify.mjs'; import { Rays } from './rays.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), DIR = process.env.NAMED || path.join(ROOT, 'named'), J = JSON.parse(fs.readFileSync(path.join(DIR, 'named.json'))).named;
const heads = {}, model = (n) => heads[n] ||= (() => { const b = fs.readFileSync(path.join(DIR, 'models', n + '.bin')); return JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4))); })();
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'world/_tmp/layout.json'))), by = new Map(), out = {};
for (const e of J) if (e.model && (e.loc || e.stand) && L[e.zone] && fs.existsSync(path.join(DIR, 'models', e.model + '.bin'))) (by.get(e.zone) || by.set(e.zone, []).get(e.zone)).push(e);
for (const [z, list] of [...by].sort()) {
  const { meshes } = loadZone(z), T = [], land = []; for (const m of meshes) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (!mt?.tex || !mt.cls?.k || mt.cls.k === K.WATER || mt.method === 0) continue; land.push(mt.cls.k === K.GROUND); for (let q = 0; q < 3; q++) { const i = m.idx[t * 3 + q] * 3; T.push(-m.pos[i + 1], m.pos[i + 2], -m.pos[i]); } }
  const rays = new Rays({ T: Float64Array.from(T), K: new Uint8Array(T.length / 9), n: T.length / 9 }, 10), hit = (o, d, m) => { const r = rays.hit(o, d, m); return rays.t < 0 ? m : r; }, DOWN = [0, -1, 0], UP = [0, 1, 0];
  for (const e of list) { const [a, b, h] = e.stand || (Array.isArray(e.loc[0]) ? e.loc[0] : e.loc), s = L[z].turn ? 1 : -1, x = s * b, w = s * a, M = model(e.model), size = e.look?.size || 1, tall = (M.height || 8) * size;
    // the floor: the one nearest under the height that is given, else the lowest one with head room
    let y = null; if (h != null) { const d = hit([x, h + 8, w], DOWN, 80); y = d < 80 ? h + 8 - d : null; } if (y === null) { let top = 3000; const l = []; for (let i = 0; i < 40; i++) { const d = hit([x, top, w], DOWN, 6000); if (d >= 6000) break; top -= d; if (hit([x, top + 1, w], UP, tall * .7) >= tall * .7) l.push(top); top -= .5; } y = h == null ? l.at(-1) ?? null : l.sort((p, q) => Math.abs(p - h) - Math.abs(q - h))[0] ?? h; }
    if (y === null) { console.log('no floor', e.id, z, x, w); continue; }
    const N = 48, F = Array.from({ length: N }, (_, i) => { const r = i / N * Math.PI * 2, d = [Math.sin(r), 0, Math.cos(r)]; return Math.min(...[.3, .55].map((k) => hit([x, y + tall * k, w], d, 500))); });
    // where the picture is taken from: a little to the side of the face, and shifted, so that the card does not cover the figure. Is there room for that?
    const mid = y + tall * .52, back = (yaw) => { const c = yaw + .38, d = [Math.sin(c), .05, Math.cos(c)], e = [-Math.cos(c), 0, Math.sin(c)], side = Math.min(hit([x, mid, w], e, 6), 6), o = side - 1.5; return [side, o > .5 ? Math.min(...[0, .33, .66, 1].map((k) => hit([x + e[0] * o * k, mid, w + e[2] * o * k], d, 500))) : 0]; };
    const fair = Array.from({ length: N }, (_, i) => { const [side, room] = back(i / N * Math.PI * 2); return side > 5 && room > 14; }), some = fair.includes(true);
    let best = -1, yaw = 0; for (let i = 0; i < N; i++) { if (some && !fair[i]) continue; let q = 0; for (let k = -5; k <= 5; k++) q += Math.min(260, F[(i + k + N) % N]) * (1 - Math.abs(k) / 7); if (q > best + 1) { best = q; yaw = i / N * Math.PI * 2; } }
    const room = back(yaw)[1], roof = hit([x, y + tall, w], UP, 100); out[e.id] = [x, y, w, yaw, room, tall, roof < 100 ? roof : 0, (hit([x, y + 1, w], DOWN, 5), rays.t >= 0 && !land[rays.t]) ? 1 : 0].map((v) => +v.toFixed(2)); console.log(e.id.padEnd(28), z.padEnd(14), 'tall', tall.toFixed(0).padStart(3), 'floor', y.toFixed(1), h == null ? '' : `given ${h}`, 'nearest wall', Math.min(...F).toFixed(0), 'room', room.toFixed(0), 'roof', roof.toFixed(0), some ? '' : 'TIGHT'); }
}
fs.writeFileSync(path.join(ROOT, 'data/named.json'), JSON.stringify(out));
