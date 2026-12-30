// The women of the dwarves and the coldain who keep shops: a townswoman, broader, with a larger head and short legs. The gear is that of townswoman.
import { townswoman } from './townswoman.mjs';
import { DRESS } from './stancekit.mjs';
import { stout, plump } from './stoutkit.mjs';
export default () => stout(plump(townswoman('shortwoman', { pose: { ...DRESS, stepL: [-.02, 0, .02], stepR: [.01, .01, .05] }, body: { w: .615, headS: 1.0, head: [0, 5.84, .08] }, face: { nose: 1.25, cheek: 1.15, jaw: 1.12, ear: .9 } }), 1, .20), { legs: [.50, 2.30, 1.08], wide: 1.32, deep: 1.22, head: 1.54, face: 1.60, foot: 1.5 });
