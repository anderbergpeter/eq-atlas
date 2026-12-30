// Skyshrine: in from the Wakening Land on foot and out again; the statue in the pool to Cobalt Scar and back
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const G = JSON.parse(fs.readFileSync('atlas/data/gates.json'));
const inW = G['wakening,skyshrine,-34236,32935'][0], out = G['skyshrine,wakening,-34179,32957'][0];
const mid = (b) => [(b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2];
await P.ev(`(async () => { const Q = window.Q; await Q.stand('wakening', ${JSON.stringify(inW.in.slice(0, 3))}, { world: true, wait: 5000 }); await Q.frames(60); window.ST = () => { const p = Q.pos(); return p.mode + ' ' + atlas.zoneIn + ' zone ' + p.zone + ' world ' + p.world.map(Math.round).join() + ' local ' + (p.local || []).map(Math.round).join(); }; window.GO = async (t, o) => { const r = await Q.go(t, o || { D: 3, max: 40000, tries: 3 }); await Q.idle(); await Q.frames(30); return r.r + ' | ' + window.ST(); }; })()`);
console.log('at the door outside:', await P.ev('window.ST()'));
console.log('walk in:', await P.ev(`window.GO(${JSON.stringify(mid(inW.box))})`)); await P.shot('sk-in');
for (const l of [[780, 0, 200], [700, 0, 40], [640, 0, -48]]) console.log('deeper', l.join(), await P.ev(`window.GO(window.Q.world('skyshrine', ${JSON.stringify(l)}))`));
for (const l of [[700, 0, 40], [780, 0, 200], [780, 0, 240]]) console.log('back', l.join(), await P.ev(`window.GO(window.Q.world('skyshrine', ${JSON.stringify(l)}))`));
console.log('out through the door:', await P.ev(`window.GO(${JSON.stringify(mid(out.box))})`)); await P.shot('sk-out');
console.log('on from there:', await P.ev(`window.GO(${JSON.stringify([inW.in[0] + 90, null, inW.in[2] - 60])})`));
// the statue
console.log('pool edge:', await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('skyshrine', [327, 40, -470]); await Q.frames(60); return window.ST() + ' statue offered ' + (W.statue()?.id ?? 'no'); })()`));
console.log('toward the statue:', await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, t = Q.world('skyshrine', [327, 40, -555]); for (let i = 0; i < 400; i++) { if (W.statue()) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = 0; await Q.frames(1, i % 30 < 4 ? ['KeyW', 'Space'] : ['KeyW']); } const s = W.statue(); return window.ST() + ' statue offered ' + (s ? s.id + ' ahead ' + s.ahead : 'no'); })()`)); await P.shot('sk-statue');
const press = `(async () => { const Q = window.Q; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', key: 'e', bubbles: true })); await new Promise((r) => setTimeout(r, 4000)); await Q.idle(); await Q.frames(60); const W = atlas.walk; return window.ST() + ' statue offered ' + (W.statue()?.id ?? 'no') + ' walking ' + !!atlas.rig.foot; })()`;
console.log('after E:', await P.ev(press)); await P.shot('sk-cobalt');
console.log('E again:', await P.ev(press)); await P.shot('sk-back');
P.done();
