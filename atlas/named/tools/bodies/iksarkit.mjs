// The head of an iksar: a flat scaled snout full of teeth, a heavy brow, a fringe of spikes behind the jaws.
import { add, sub, mul, norm, lerp, clamp, smooth, noise } from '../sculpt.mjs';
import { teethRound } from './teethkit.mjs';
/** H skin, E eyes, N teeth and spikes; T as from headAt; open: how far the mouth gapes, spikes: how long the fringe is */
export function iksarHead(H, E, N, T, o = {}) {
  const f = { open: .10, spikes: 1, crest: 0, snout: 1, eye: .045, ...o }, L = f.snout, k = (x) => x * T.s, lo = -.10 - f.open;
  H.add(T.egg([0, .10, -.10], [.235, .235, .33]), 'head', 0).add(T.egg([0, .16, -.02], [.20, .19, .26]), 'head', k(.08)).add(T.limb([0, .06, .12], [0, -.02, .44 * L], .185, .115, [[0, 1, 0], .72]), 'head', k(.10)).add(T.egg([0, .015, .47 * L], [.105, .075, .085]), 'head', k(.05));
  H.add(T.limb([0, -.16, -.06], [0, lo - .02, .38 * L], .150, .085, [[0, 1, 0], .60]), 'jaw', k(.04)).add(T.egg([0, lo - .02, .40 * L], [.085, .05, .07]), 'jaw', k(.05));
  for (const q of [-1, 1]) { H.add(T.tube([[q * .06, .15, .30], [q * .15, .20, .18], [q * .20, .18, .02], [q * .18, .16, -.14]], [.030, .050, .045, .02], { n: 9 }), 'head', k(.05)).add(T.egg([q * .185, -.10, -.02], [.075, .13, .13]), 'jaw', k(.08)).add(T.tube([[q * .13, -.065, .06], [q * .125, -.075, .25 * L], [q * .07, -.06, .44 * L]], .030, { n: 7 }), 'head', k(.03)); H.cut(T.egg([q * .172, .098, .185], [.05, .034, .055]), k(.02)); H.cut(T.egg([q * .045, .055, .53 * L], [.016, .014, .03]), k(.012)); E.add(T.ball([q * .140, .098, .170], f.eye), 'head', 0); }
  H.cut(T.egg([0, (lo - .06) / 2 + .02, .30 * L], [.105, .012 + f.open * .55, .26 * L]), k(.015));
  if (N) { for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const z = (.10 + i * .055) * L, x = q * (.118 - .008 * i - (i === 6 ? .02 : 0)), l = i === 5 ? .085 : i & 1 ? .045 : .06; N.add(T.limb([x, -.075, z], [x * .97, -.075 - l, z + .008], .016, .003), 'head', 0); if (i < 6) N.add(T.limb([x * .92, lo - .005, z - .01], [x * .90, lo + l * .85, z], .014, .003), 'jaw', 0); }
    /* and round the tip of the snout */ teethRound(N, { of: [H], T, bone: 'head', from: [-.04, .4 * L], to: [-.045, .455 * L], front: 6, len: (t, i) => .040 + .014 * (i % 2), r: .013 }); teethRound(N, { of: [H], T, bone: 'jaw', up: 1, from: [lo - .015, .3 * L], to: [lo - .018, .405 * L], front: 4, len: (t, i) => .036 + .012 * (i % 2), r: .012 });
    if (f.spikes) for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -.5 + i * .38, b = [q * (.205 - .008 * i), .10 + .20 * Math.sin(a) - .02, -.17 - .012 * i], d = [q * (.17 - .02 * i), .20 * Math.sin(a), -.15]; N.add(T.limb(b, add(b, mul(d, f.spikes)), .038, .004), 'head', 0); }
    if (f.crest) for (let i = 0; i < 6; i++) { const z = .10 - i * .10, y = .345 - .012 * i * i * .8; N.add(T.limb([0, y - .03, z], [0, y + .13 * f.crest * (1 - .08 * i), z - .10], .034, .004), 'head', 0); } }
}
/** scales as shade: small plates with dark seams */
export const scaly = (a0 = .55, b = .55, s = 15) => (p) => { const r = Math.floor(p[1] * s), u = Math.atan2(p[0], p[2] + .3) * s * .32 + (r & 1) * .5, x = u - Math.floor(u) - .5, y = p[1] * s - r - .5, e = smooth(.30, .52, Math.max(Math.abs(x), Math.abs(y) * .9)), v = (a0 + b * noise(p[0] * 3, p[1] * 3, p[2] * 3)) * (1 - .5 * e) * (.85 + .3 * noise(Math.floor(u) * 1.7, r * 2.3, 1)); return [v, v, v]; };
