// set down at places where a walk ended and walk home: node qa/quest/home.mjs zone:x,y,z "x,y,z;x,y,z"
import fs from 'node:fs'; import { page } from './lib.mjs';
const [z, c] = process.argv[2].split(':'), ends = process.argv[3].split(';').map((q) => q.split(',').map(Number));
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('${z}', ${JSON.stringify(c.split(',').map(Number))}); await Q.frames(90); const home = [W.p.x, W.p.y, W.p.z], out = [];
  for (const e of ${JSON.stringify(ends)}) { W.p.set(e[0], e[1] + .5, e[2]); W.v.set(0, 0, 0); while (!W.gather(e[0], e[2], 20)); await Q.frames(90); const at = [W.p.x, W.p.y, W.p.z].map(Math.round); const g = await Q.go(home, { D: 4, max: 60000, tries: 6 }); out.push(at + ' home: ' + g.r + (g.r === 'there' ? '' : ', stops at ' + [W.p.x, W.p.y, W.p.z].map(Math.round) + ' ' + Math.round(Math.hypot(W.p.x - home[0], W.p.z - home[2])) + ' from home')); }
  return out.join('\\n'); })()`));
P.done();
