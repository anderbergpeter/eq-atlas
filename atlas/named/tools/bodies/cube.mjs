// A gelatinous cube, as the crypt caretaker of Old Sebilis: a great block of clear blue slime that fills the passage, and the skeleton of someone it
// has swallowed hanging inside.
import { Body, add, mul, smooth, clamp, ball, box, noise } from '../sculpt.mjs';
import { bones, headAt } from './parts.mjs';
import { fb } from './wearkit.mjs';
export default () => {
  const rig = { root: [null, [0, 2.4, 0]], top: ['root', [0, 3.2, 0]], in: ['root', [0, 3.0, 0]] }; const B = new Body('cube', rig, { bone: { c: '#d8d4c4', kind: 'bone' }, slime: { c: '#183a66', kind: 'jelly' } }); B.reach = 7; B.far = .16; B.farTris = 460; B.aoR = .6; B.angle = .6;
  const P = B.piece('bones', { cell: .026, slot: 'bone', tris: [9000, 1900], k: .01 }), S = .62, o = [0, 1.05, -.1], put = (f, k) => { P.add((x, y, z) => { const a = (y - 2.9) * .0; const c = Math.cos(.16), s = Math.sin(.16), X = x - o[0], Y = y - o[1] - 1.9; return f((X * c + Y * s) / S, (Y * c - X * s + 1.9) / S, (z - o[2]) / S) * S; }, 'in', k ? k * S : undefined); }, Q = { add(f, b, k) { put(f, k); return Q; }, cut(f, k = 0) { P.cut((x, y, z) => { const c = Math.cos(.16), s = Math.sin(.16), X = x - o[0], Y = y - o[1] - 1.9; return f((X * c + Y * s) / S, (Y * c - X * s + 1.9) / S, (z - o[2]) / S) * S; }, k * S); return Q; } };
  P.ao = 1; bones({ skull: Q, jaw: Q, teeth: Q, trunk: Q, body: Q, ribs: Q, spine: Q, arms: Q, legs: Q, hands: Q, feet: Q, limbs: Q, bone: Q }, { head: headAt([.04, 5.45, .14], .84, .20) }); P.paint = (p) => { const v = .55 + .8 * fb(p, 4); return [v, v * .97, v * .9]; };
  const wt = (x, y) => { const t = smooth(1.2, 4.6, y); return { root: 1 - t, top: t }; };
  const G = B.piece('slime', { cell: .055, slot: 'slime', tris: [5200, 1100], soft: .1 }); G.add(box([0, 2.52, 0], [2.42, 2.50, 2.42], .62), wt, 0); G.warp = (x, y, z, d) => Math.abs(d) < .5 ? .16 * (noise(x * .9, y * .9, z * .9) - .5) + .05 * (noise(x * 2.6, y * 2.6, z * 2.6) - .5) : 0; G.keep((x, y) => -y, 0); G.paint = (p) => { const v = .7 + .6 * fb(p, 1.1); return [v, v, v]; };
  return B;
};
