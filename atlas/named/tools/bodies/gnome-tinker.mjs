// A gnome in working clothes, as Retlon Brenclog in Crushbone: the great head of the gnomes, bald with grey hair at the sides, a dark red shirt with short
// sleeves, a breast piece of tan leather with pockets, orange brown breeches and boots, and leather round the wrists.
import { stout } from './stoutkit.mjs';
import { add, sub, lerp, clamp, smooth, egg, limb, tube, noise } from '../sculpt.mjs';
import { giant, X, both } from './giantkit.mjs';
import { over } from './folkkit.mjs';
import { EASY } from './stancekit.mjs';
import { gnomeHead } from './gnome.mjs';
import { fb, wear, flesh, front, boots, cuff } from './wearkit.mjs';
export default () => {
  const B = giant('gnome-tinker', { pose: EASY, m: .62, w: .80, drop: 1.10, headS: 2.25, head: [0, 5.42, .12], tilt: .06, J: { hip: [.32, 2.28, 0], knee: [.44, 1.30, .10], ankle: [.50, .34, -.06], sh: [.74, 3.98, -.02], el: [1.08, 3.12, -.06], wr: [1.20, 2.42, .26] }, slots: {
    skin: { c: '#a8806c', kind: 'flesh', grain: 2 }, eye: { c: '#dcdcd6', kind: 'wet' }, hair: { c: '#767c84', kind: 'hair' }, shirt: { c: '#6a2028', kind: 'cloth', grain: 2 }, hose: { c: '#6a3410', kind: 'cloth', grain: 2 }, tan: { c: '#8a5c1e', kind: 'leather', grain: 1.6 }, boot: { c: '#6c3a0c', kind: 'leather', grain: 1.6 }, band: { c: '#4a220c', kind: 'leather', grain: 2 } } }), J = B.J; B.reach = 8.6;
  const S = B.piece('body', { cell: .028, slot: 'skin', tris: [6400, 1300], soft: .05, k: .04 }); B.trunk(S); B.arms(S); B.legs(S); B.hands(S, null, .74, 1.45, [.8, 1.0], 0); S.add(limb([0, 4.0, -.06], [0, 4.62, .02], .34, .30), 'neck', .12); S.paint = flesh(.74, .42, .16); S.hide = (p) => p[1] < 3.9 && Math.abs(p[0]) < .62 || p[1] < 2.2 && Math.abs(p[0]) < .8;
  const H = B.piece('hose', { cell: .026, slot: 'hose', tris: [3600, 720], soft: .06 }); over(H, S, .055, (x, y) => Math.max(y - 2.62, .4 - y, Math.abs(x) - .80)); H.paint = wear(4, .6, .8);
  const C = B.piece('shirt', { cell: .026, slot: 'shirt', tris: [5200, 1000], soft: .06 }); over(C, S, .070, (x, y, z) => { let d = Math.max(2.28 - y, y - 4.32); const q = x > 0 ? 1 : -1, s = X(q, J.sh), u = sub(X(q, J.el), s), t = ((x - s[0]) * u[0] + (y - s[1]) * u[1] + (z - s[2]) * u[2]) / (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]); if (Math.abs(x) > .60) d = Math.max(d, t - .62); return d; }); C.warp = (x, y, z, d) => Math.abs(d) < .1 ? .012 * Math.sin(y * 7 + 3 * noise(x * 3, y * 2, z * 3)) : 0; C.paint = wear(4, .62, .75);
  // the breast piece with its rows of pockets, a seam round it and the straps over the shoulders
  const V = B.piece('breast', { cell: .021, slot: 'tan', tris: [4200, 820], soft: .05, k: .03 }); over(V, S, .125, (x, y, z) => Math.max(Math.abs(x) - .46 + .10 * smooth(3.4, 4.2, y), y - 4.10, 2.36 - y, .02 - z)); over(V, S, .115, (x, y, z) => Math.max(Math.abs(Math.abs(x) - .30) - .085, 3.9 - y, y - 4.6)); for (const [x, y, w, h] of [[-.19, 3.66, .13, .12], [.19, 3.66, .13, .12], [0, 3.22, .32, .13], [-.20, 2.78, .15, .13], [.20, 2.78, .15, .13]]) { const z = front(V, x, y); V.add(egg([x, y, z - .02], [w * 1.12, h * 1.12, .10]), y > 3.4 ? 'chest' : 'spine', .02).add(tube([[x - w * .9, y + h * .75, front(V, x - w * .9, y + h * .75) + .03], [x, y + h * .62, z + .075], [x + w * .9, y + h * .75, front(V, x + w * .9, y + h * .75) + .03]], .034, { n: 8 }), y > 3.4 ? 'chest' : 'spine', .01); } V.paint = (p) => { const e = Math.max(Math.abs(p[0]) - .40, p[1] - 4.02, 2.44 - p[1]), v = (.55 + .85 * fb(p, 4)) * (1 - .35 * smooth(-.03, 0, e) * smooth(.04, .01, e)); return [v, v * .97, v * .9]; };
  const G = B.piece('boots', { cell: .024, slot: 'boot', tris: [2600, 520], soft: .04 }); boots(G, B, { top: .30, r: [.255, .175], L: .98, toe: [.15, .105, .20] }); G.paint = wear(4, .6, .8);
  const W = B.piece('bands', { cell: .020, slot: 'band', tris: [1200, 240], soft: .04 }); both((q, z) => cuff(W, X(q, J.el), X(q, J.wr), .58, .94, .185, .160, 'farm' + z, .01)); W.paint = wear(5, .6, .8);
  gnomeHead(B, true);
  return stout(B, { wide: 1.26, deep: 1.30, neck: 4.50, face: 1.04, foot: 1.2 });
};
