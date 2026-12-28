// Boogoog of the Frontier Mountains: the yeti in rust brown fur, heavier, with a cream breast and belly of fur, a crest on the skull and long bared teeth.
import yeti from './yeti.mjs';
import { limb, egg, smooth, noise } from '../sculpt.mjs';
export default () => {
  const B = yeti(), T = B.T, by = (n) => B.pieces.find((p) => p.name === n), F = by('body'), P = by('skin'); B.name = 'bigfoot'; B.slots.fur = { c: '#663b17', kind: 'hair', grain: 2.4 }; B.slots.belly = { c: '#a8977c', kind: 'hair', grain: 2.4 }; B.slots.skin = { c: '#80695a', kind: 'skin', grain: 2.2 }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i]));
  // heavier in the trunk, the shoulders and the thighs, and the crest of a gorilla
  F.add(egg([0, 3.35, .06], [.78, .78, .60]), 'spine', .25).add(egg([0, 4.10, .04], [.92, .74, .66]), 'chest', .25); for (const q of [-1, 1]) F.add(egg([q * .98, 4.62, .02], [.44, .46, .44]), 'uarm' + (q > 0 ? 'L' : 'R'), .16).add(egg([q * .44, 2.15, .10], [.42, .58, .42]), 'thigh' + (q > 0 ? 'L' : 'R'), .16);
  F.add(T.limb([0, .34, .06], [0, .56, -.16], .13, .07), 'head', .12).add(T.limb([0, .50, -.10], [0, .30, -.42], .08, .09), 'head', .10);
  // the light fur: from the collar bones to the groin, its edge ragged
  P.p.pop(); P.tris = [7600, 1500];
  const bare = (x, y, z) => { const e = .16 * (noise(x * 9, y * 3, 5) - .5); return Math.max(Math.abs(x) - (.44 + .22 * smooth(2.4, 3.2, y) - .12 * smooth(4.2, 4.7, y)) + e, y - 4.72 + e, 2.42 - y + .5 * Math.abs(x) + e, .02 - z); };
  F.warp = (x, y, z, d) => Math.abs(d) < .22 ? .105 * (noise(x * 12, y * 2.6, z * 12) - .55) : 0;
  const V = B.piece('belly', { cell: .034, slot: 'belly', tris: [3200, 700], soft: .05, k: 0 }); V.add((x, y, z) => { const b = bare(x, y, z); return b > .3 ? b : Math.max(b * .8, F.d(x, y, z) - .030); }, (x, y, z) => Object.fromEntries(F.skin(x, y, z).w), 0); V.warp = (x, y, z, d) => Math.abs(d) < .16 ? .035 * (noise(x * 16, y * 3.4, z * 16) - .55) : 0; V.uv = F.uv; V.paint = (p) => { const v = .80 + .32 * noise(p[0] * 16, p[1] * 3.4, p[2] * 16); return [v, v, v]; };
  // the bared teeth: a row above and one below, the corner teeth long
  const M = B.piece('teeth', { cell: .012, slot: 'tooth', tris: [900, 200], k: 0 }); for (let i = -3; i <= 3; i++) { const t = i * .3, x = Math.sin(t) * .155, z = .225 + Math.cos(t) * .150, l = Math.abs(i) === 2 ? .095 : .045; M.add(T.limb([x, -.195, z], [x, -.195 - l, z + .010], .024, .010), 'head', 0).add(T.limb([x * .94, -.268, z - .022], [x * .94, -.268 + l * .85, z - .012], .022, .009), 'jaw', 0); }
  return B;
};
