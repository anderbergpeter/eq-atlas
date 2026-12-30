// A bald gnome with a grey moustache in a long robe with wide sleeves, as Jennus Lyklobar of the Skyfire Mountains.
import { thinGnome } from './gnome.mjs';
import { stout } from './stoutkit.mjs';
import { add, lerp, smooth, limb, ball } from '../sculpt.mjs';
import { X, both } from './giantkit.mjs';
import { robe, sleeve, belt, folds, flesh, wear, front } from './wearkit.mjs';
export default () => {
  const B = thinGnome(), J = B.J, by = (n) => B.pieces.find((p) => p.name === n), S = by('leather'); B.name = 'gnome-mage'; B.pieces = B.pieces.filter((p) => !/^(studs|cap|helm)$/.test(p.name)); for (const n of ['bald', 'stache']) by(n).part = 'body';
  B.slots.leather = { c: '#5a1216', kind: 'cloth', grain: 1.3 }; B.slots.cloth = { c: '#3a0a0e', kind: 'cloth', grain: 1.3 }; delete B.slots.steel; delete B.slots.cap; delete B.slots.glove; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i]));
  // the bare hands; the quilted suit shrinks away under the robe
  const G = by('gloves'); G.slot = 'skin'; G.p = G.p.filter((e) => typeof e.bone !== 'string' || !/^(farm|shin|foot)/.test(e.bone)); G.paint = flesh(.74, .42, .16);
  S.p.length = 0; S.warp = null; S.tris = [9000, 1800]; B.trunk(S, .09); robe(S, { y1: 2.95, y0: .06, w: [.60, .92], d: [.50, .80], z: 0, folds: .045, n: 11, th: .028, from: 2.2, to: 1.0 }); both((q, z) => { const s = X(q, J.sh), e = X(q, J.el), w = X(q, J.wr); S.add(limb(add(s, [q * -.05, .02, 0]), e, .30, .25), 'uarm' + z, .10); sleeve(S, lerp(s, e, .80), lerp(e, w, 1.0), .25, .36, 'farm' + z, .024, .12); }); S.add(limb([0, 4.15, -.02], [0, 4.62, .08], .42, .36), 'chest', .10); S.paint = folds(11, .62, .62, .32);
  const C = B.piece('sash', { cell: .024, slot: 'cloth', tris: [1500, 320], soft: .04, k: .02 }); C.add((x, y, z) => Math.max(S.d(x, y, z) - .035, Math.abs(y - 2.72 + .03 * Math.sin(x * 9)) - .11, Math.abs(x) - .95), 'root'); C.paint = wear(5, .7, .6);
  return stout(B, { wide: 1.26, deep: 1.30, neck: 4.50, face: 1.04, foot: 1.2 });
};
