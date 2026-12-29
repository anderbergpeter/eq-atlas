// The dwarves of Kaladim and the coldain of Thurgadin who keep shops: a townsman, broader, with a larger head, short legs and a beard down on the breast.
// The gear is that of townsman, and `longbeard`.
import { townsman } from './townsman.mjs';
import { shorten } from './halfling-lady.mjs';
export default () => shorten(townsman('shortman', { long: true, body: { m: .40, w: .78, headS: 1.14, head: [0, 5.98, .12] }, face: { nose: 1.35, noseW: 1.2, cheek: 1.2, brow: 1.3, jaw: 1.12, ear: 1.0 }, J: { sh: [.62, 5.06, -.03], el: [.90, 4.12, -.12], wr: Object.assign([1.00, 3.28, .20], { R: [-.96, 3.36, .40] }) } }), .50, 2.30, .95);
