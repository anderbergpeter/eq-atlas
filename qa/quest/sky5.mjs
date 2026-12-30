// the game's way down from the pool to the bank: through the false wall west of the eight-sided room, then under the pool. Walk it in the atlas, and picture the wall
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q; await Q.stand('skyshrine', [751, 40, -290]); await Q.frames(120); await Q.stand('skyshrine', [320, 40, -345]); await Q.frames(60); })()`);
const legs = [[320, 40, -345], [275, 40, -345], [233, 40, -345], [233, 40, -395], [233, 10, -460], [233, 10, -528], [320, 10, -528], [390, 10, -528], [390, 10, -470], [390, 10, -455], [480, 10, -455], [565, 10, -455], [565, 10, -528], [640, 10, -528]];
for (let i = 1; i < legs.length; i++) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, g = Q.world('skyshrine', ${JSON.stringify(legs[i])}); const from = Q.pos().local.map(Math.round); const x = await Q.go(g, { D: 2.5, max: 20000, tries: 2 }); return JSON.stringify({ to: ${JSON.stringify(legs[i].join())}, from: from.join(), r: x.r, at: Q.pos().local.map(Math.round).join() }); })()`);
  console.log(r);
}
for (const [n, at, to, pitch] of [['fake-east', [325, 40, -345], [233, 40, -345], 0], ['fake-near', [298, 40, -345], [233, 40, -345], 0], ['fake-west', [260, 40, -345], [325, 40, -345], 0], ['corr-south', [233, 40, -348], [233, 40, -420], -.25], ['corr-low', [233, 40, -385], [233, 10, -460], -.45]]) {
  const got = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; Q.hideUI(); await Q.stand('skyshrine', ${JSON.stringify(at)}); const a = Q.world('skyshrine', ${JSON.stringify(at)}), b = Q.world('skyshrine', ${JSON.stringify(to)}); W.p.set(a[0], a[1] + .5, a[2]); W.v.set(0, 0, 0); W.from = null; W.yaw = Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])); W.pitch = ${pitch}; await Q.frames(30); return Q.pos().local.map(Math.round).join(); })()`);
  await P.shot(n); console.log(n, got);
}
P.done();
