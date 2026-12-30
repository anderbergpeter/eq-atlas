import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('skyshrine', [330, 44, -350], { wait: 6000 }); await Q.frames(120); W.yaw = Math.PI / 2; W.pitch = 0; await Q.frames(20); Q.hideUI(); return 'at ' + Q.pos().local.map(Math.round).join(); })()`)); await P.sleep(2500); await P.shot('sky-w');
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; W.yaw = -Math.PI / 2; await Q.frames(20); return 1; })()`)); await P.sleep(2000); await P.shot('sky-e');
console.log('through the false wall', await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; W.yaw = Math.PI / 2; await Q.frames(400, ['KeyW']); return Q.pos().local.map(Math.round).join(); })()`)); await P.sleep(2000); await P.shot('sky-c');
P.done();
