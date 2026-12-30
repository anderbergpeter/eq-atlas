// as a person does it: in through Skyshrine's door and out again, turn round and look at the door; then walk out to open ground
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const G = JSON.parse(fs.readFileSync('atlas/data/gates.json'));
const inW = G['wakening,skyshrine,-34236,32935'][0], out = G['skyshrine,wakening,-34179,32957'][0];
const mid = (b) => [(b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2];
await P.ev(`(async () => { const Q = window.Q; await Q.stand('wakening', ${JSON.stringify(inW.in.slice(0, 3))}, { world: true, wait: 6000 }); await Q.frames(60); await Q.go(${JSON.stringify(mid(inW.box))}, { D: 3 }); await Q.idle(); await Q.frames(60); await Q.go(${JSON.stringify(mid(out.box))}, { D: 3 }); await Q.idle(); await Q.frames(60); Q.hideUI(); return 1; })()`);
const look = async (name) => { await P.sleep(4000); await P.ev(`(async () => { await window.Q.frames(5); return 1; })()`); await P.sleep(500); await P.shot(name); console.log(name, await P.ev(`JSON.stringify([atlas.mode, atlas.walk.p.toArray().map(Math.round), +atlas.walk.yaw.toFixed(2)])`)); };
await look('o-arrive');
await P.ev(`(async () => { atlas.walk.yaw = Math.PI / 2; await window.Q.frames(5); return 1; })()`); await look('o-turned');


P.done();
