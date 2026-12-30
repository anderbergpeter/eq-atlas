// walk between given world points in one zone's world mode: node qa/quest/way.mjs "x,y,z>x,z;..."
import fs from 'node:fs'; import { page } from './lib.mjs';
const legs = process.argv[2].split(';').map((l) => l.split('>').map((p) => p.split(',').map(Number)));
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [f, t] of legs) console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, f = ${JSON.stringify(f)}, t = ${JSON.stringify(t)};
  if (!atlas.rig.foot) { atlas.ground(); atlas.rig.setFree(false); atlas.rig.fly(f[0], f[2], 120, { dur: 0 }); await new Promise((r) => setTimeout(r, 2500)); await W._ready(f[0], f[2]); await W.start(); for (let i = 0; i < 80 && (!atlas.rig.foot || W.glide); i++) await new Promise((r) => setTimeout(r, 60)); W.glide = null; }
  await Q.gather(f[0], f[2], 20); W.p.set(f[0], f[1] + .5, f[2]); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.from = null; await Q.frames(90);
  const at = Q.pos(), trail = []; let n = 0; const g = await Q.go([t[0], null, t[1]], { D: 4, max: 60000, tries: 6, step: () => { if (n++ % 30 === 0) trail.push([W.p.x, W.p.y, W.p.z].map(Math.round).join()); } });
  return f + ' (' + at.zone + ', stands at y ' + Math.round(at.world[1]) + ') > ' + t + ': ' + g.r + ', ends ' + Q.pos().zone + ' ' + [W.p.x, W.p.y, W.p.z].map(Math.round) + (g.r === 'there' ? '' : ', ' + Math.round(Math.hypot(W.p.x - t[0], W.p.z - t[1])) + ' left'); })()`));
P.done();
