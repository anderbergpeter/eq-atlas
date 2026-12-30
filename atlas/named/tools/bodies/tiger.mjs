// A tiger, as those of Emerald Jungle, the Stonebrunt Mountains and Kerra Isle: the body of the panther, orange with black stripes and a white belly. With
// `spots` a leopard, as the Prowler of the Jungle: pale grey with dark roses all over.
import panther from './panther.mjs';
import { egg, smooth, noise, fbm } from '../sculpt.mjs';
export const cat = (name, o = {}) => {
  const B = panther(); B.name = name; const by = (n) => B.pieces.find((p) => p.name === n), P = by('body'), H = by('head');
  B.slots = { ...B.slots, fur: { c: o.fur || '#a49a8c', kind: 'hair', grain: 3.2 }, claw: { c: '#3a3028', kind: 'horn' }, nose: { c: '#7a3c38', kind: 'wet' }, eye: { c: '#b08a20', kind: 'wet' }, whisker: { c: '#b4b0a8', kind: 'bone' } };
  P.p.splice(P.p.findIndex((q) => q.op === 2), 0, { f: egg([0, 2.85, .95], [.70, .86, .92]), bone: 'chest', k: .2, op: 0 });
  const wob = (p, s) => noise(p[0] * s + 3, p[1] * s, p[2] * s);
  // stripes run round the trunk, the legs and the tail
  const stripe = (p) => { const leg = smooth(2.1, 1.7, p[1]) * (p[2] < -2.6 ? 0 : 1), tail = p[2] < -2.55 && p[1] > 2.4, u = tail ? p[1] * 9 + p[2] * 5 : leg > .5 ? p[1] * 10 + 1.6 * wob(p, 2.2) : p[2] * 8.5 + p[1] * 1.3 + 3.2 * wob(p, 1.6), w = .52 + .30 * wob(p, 2.7); return smooth(w, w + .14, Math.sin(u)) * (leg > .5 ? smooth(.0, .2, Math.abs(Math.sin(u))) : 1); };
  const rose = (p, s) => { const n = noise(p[0] * s + 5, p[1] * s, p[2] * s); return smooth(.56, .62, n) * (1 - .6 * smooth(.74, .82, n)); };
  const coat = (hd) => (p) => {
    const v = .70 + .46 * fbm(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4) + .20 * noise(p[0] * 12, p[1] * 12, p[2] * 4), x = Math.abs(p[0]);
    const w = hd ? Math.max(smooth(3.40, 3.22, p[1]), .9 * smooth(.10, .17, x) * smooth(.33, .25, x) * smooth(3.66, 3.72, p[1]) * smooth(3.88, 3.80, p[1])) : Math.max(smooth(2.40, 2.05, p[1]) * smooth(.42, .22, x) * (p[2] > -2.4 ? 1 : 0), smooth(2.9, 2.5, p[1]) * smooth(1.5, 1.7, p[2]));
    const st = o.spots ? rose(p, hd ? 11 : 5.2) * (hd ? smooth(.06, .16, x) + .4 : 1) : hd ? Math.pow(Math.abs(Math.sin(p[2] * 9 + 5 * x + p[1] * 7 + 1.5 * wob(p, 3))), 5) * smooth(.12, .26, x) + smooth(3.92, 4.02, p[1]) * Math.pow(Math.abs(Math.sin(p[1] * 17 + x * 6)), 4) : stripe(p), d = 1 - .93 * Math.min(1, st) * (1 - .35 * w), C = o.spots ? [1, 1, 1] : [.80, .30, .055];
    return C.map((c) => v * (c + (1.18 - c) * w) * d); };
  P.paint = coat(0); H.paint = coat(1); return B;
};
export default () => cat('tiger');
