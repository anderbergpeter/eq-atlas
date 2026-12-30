// does the game say there is water at these spots of a zone? node qa/cbwet.mjs crushbone x,y,z ...
import { wetTree, isWet } from '../atlas/tools/eq/water.mjs';
const [z, ...pts] = process.argv.slice(2), T = wetTree(z).tree;
for (const p of pts) { const [x, y, w] = p.split(',').map(Number); console.log(p, isWet(T, x, y, w) ? 'water' : 'dry'); }
