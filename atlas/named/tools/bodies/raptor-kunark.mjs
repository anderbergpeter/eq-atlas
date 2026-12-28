// The raptors of Trakanon's Teeth, as Trakanasaurus Rex: the same beast as Rapticor in the scales of the jungle, dark and mottled above, paler plates below.
import raptor from './raptor.mjs';
import { smooth, noise, clamp, sub } from '../sculpt.mjs';
import { fb } from './wearkit.mjs';
export default () => {
  const B = raptor(), S = B.pieces.find((p) => p.name === 'body'), hd = B.T([0, 0, 0]); B.name = 'raptor-kunark';
  S.paint = (p, n) => { const hdn = p[2] > hd[2] - .3 && p[1] > hd[1] - .6, mid = p[2] < -.7 ? 3.95 : p[2] > 1.7 ? 3.6 + (p[2] - 1.5) * 1.05 : 3.55, be = hdn ? smooth(.0, -.14, p[1] - hd[1]) : clamp(Math.max(smooth(.05, -.45, n[1]), (p[2] > .9 ? smooth(.15, .6, n[2]) : 0)) * smooth(2.2, 2.8, p[1]) + .55 * smooth(2.8, 1.6, p[1])), v = .62 + .6 * fb(p, 2.6), k = smooth(.42, .62, noise(p[0] * 2.6, p[1] * 2.6, p[2] * 2.2)), f = Math.abs(((p[2] * 4.5 + p[1] * 1.5) % 1 + 1) % 1 - .5) * 2, c = [1 - .5 * k, .95 - .52 * k, .92 - .5 * k], pl = [1.45, 1.55, 1.6]; return c.map((x, i) => (x * (1 - be) + pl[i] * be * (1 - .4 * smooth(.75, 1, f))) * v); };
  return B;
};
