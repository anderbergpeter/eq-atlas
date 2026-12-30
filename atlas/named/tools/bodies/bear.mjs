// A bear on four legs, as Iceberg of Everfrost and Bristletoe of the Karanas: the body of the great panda in one colour, with a longer muzzle.
import panda from './panda.mjs';
import { limb, egg } from '../sculpt.mjs';
import { headAt } from './parts.mjs';
import { pelt, fb } from './beastkit.mjs';
export default () => {
  const B = panda({ open: true }); B.name = 'bear'; B.slots.fur = { c: '#4a3420', kind: 'hair', grain: 3.4 }; B.slots.claw = { c: '#2a221c', kind: 'horn' }; const by = (n) => B.pieces.find((p) => p.name === n), low = (p, c) => { const m = 1 - .25 * fb(p, 1.4, 5); return c.map((v) => v * m); }; pelt(by('body'), .050, { s: 7, lo: .55, hi: .95, tone: low }); pelt(by('head'), .022, { s: 11, lo: .60, hi: .85, tone: low });
  // the black patches of the panda are only paint; the muzzle of a bear is longer
  const s = .16; for (const n of ['nose', 'teeth', 'gums']) { const P = by(n); P.p = P.p.map((e) => ({ ...e, f: (x, y, z) => e.f(x, y, z - s) })); const { paint } = P; if (paint) P.paint = (p, ...a) => paint([p[0], p[1], p[2] - s], ...a); } const T = headAt([0, 3.78, 2.10], 1.95, .10), H = by('head'); H.p.splice(H.p.findIndex((e) => e.op === 2), 0); const m = H.p.findIndex((e) => e.op); const add = [{ f: T.limb([0, -.02, .20], [0, -.055, .50], .180, .118), bone: 'head', k: .10, op: 0 }, { f: T.limb([0, -.20, .10], [0, -.225, .44], .135, .080, [[0, 1, 0], .7]), bone: 'jaw', k: .04, op: 0 }, { f: T.egg([-.052, -.080, .515], [.070, .060, .075]), bone: 'head', k: .05, op: 0 }, { f: T.egg([.052, -.080, .515], [.070, .060, .075]), bone: 'head', k: .05, op: 0 }]; H.p.splice(m < 0 ? H.p.length : m, 0, ...add); return B;
};
