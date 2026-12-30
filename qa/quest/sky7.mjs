// the eight-sided room's walls as one meets them: west, east, and the false wall from behind
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q; await Q.stand('skyshrine', [751, 40, -290]); await Q.frames(120); window.LOOK = async (at, to) => { const W = atlas.walk; Q.hideUI(); const a = Q.world('skyshrine', at), b = Q.world('skyshrine', to); W.p.set(a[0], a[1] + .3, a[2]); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.from = null; W.rung = null; while (!W.gather(a[0], a[2], 20)); W.yaw = Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])); W.pitch = 0; await Q.frames(30); return Q.pos().local.map(Math.round).join(); }; })()`);
for (const [n, at, to] of [['oct-west', [345, 45, -345], [280, 45, -345]], ['oct-east', [308, 45, -345], [380, 45, -345]], ['oct-back', [266, 45, -345], [340, 45, -345]]]) { console.log(n, await P.ev(`window.LOOK(${JSON.stringify(at)}, ${JSON.stringify(to)})`)); await P.shot(n); }
P.done();
