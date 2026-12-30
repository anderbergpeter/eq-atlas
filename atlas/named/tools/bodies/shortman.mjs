// The dwarves of Kaladim and the coldain of Thurgadin who keep shops: a townsman made short and broad, with fists and a head almost a third of his height, and a beard down on the breast.
// The gear is that of townsman, `longbeard` and `bare`.
import { townsman } from './townsman.mjs';
import { stout } from './stoutkit.mjs';
import { over } from './folkkit.mjs';
// `bare`: the breast of one who has nothing under an open jerkin; it ends at the top of the breeches, or it shows through them when he steps
const bare = (B) => { const S = B.S, C = B.piece('breast', { cell: .024, slot: 'skin', tris: [2600, 500], soft: .05, k: 0, part: 'bare' }); over(C, S, .006, (x, y) => Math.max(3.64 - y, y - 5.15, Math.abs(x) - .60)); return B; };
export default () => stout(bare(townsman('shortman', { long: true, hand: 1.32, curl: [1.15, 1.35], body: { m: .40, w: .78, headS: 1.14, head: [0, 5.98, .12] }, face: { nose: 1.5, noseW: 1.55, cheek: 1.35, brow: 1.75, slant: .65, open: .0165, jaw: 1.15, ear: .85, age: .4 }, J: { sh: [.62, 5.06, -.03], el: [.90, 4.12, -.12], wr: Object.assign([1.00, 3.28, .20], { R: [-.96, 3.36, .40] }) } })), { legs: [.50, 2.30, .95], wide: 1.42, deep: 1.30, head: 1.62, face: 1.70, foot: 1.2 });
