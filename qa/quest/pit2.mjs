// the way between West Commonlands and Kithicor on the public site: walk it both ways, then drop into the hollows along it and try to get out
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
console.log(await P.ev(`JSON.stringify((atlas.exits || []).filter((e) => [e.a, e.b].includes('kithicor') && [e.a, e.b].includes('commons')).map((e) => ({ a: e.a, b: e.b, x: Math.round(e.x), y: Math.round(e.y), z: Math.round(e.z), keys: Object.keys(e).join() })))`));

const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; const ex = [-28254, 45, -21866]; await Q.stand('commons', [0, 0, 0]).catch(() => 0); W.p.set(ex[0], 300, ex[2]); await Q.frames(200); Q.hideUI();
  const out = [];
  for (const h of [[-28142,116,-22178], [-28142,41,-21818], [-28310,118,-21570], [-28126,115,-21730], [-28254,116,-21602], [-28086,106,-21834]]) {
    W.p.set(ex[0] - 100, 80, ex[2] + 200); W.v?.set(0, 0, 0); await Q.frames(90);
    const g = await Q.go([h[0], h[1], h[2]], { D: 4, max: 20000, tries: 3 }); const flat = Math.round(Math.hypot(W.p.x - h[0], W.p.z - h[2])), dy = Math.round(W.p.y - h[1]);
    W.p.set(h[0], h[1] + 1, h[2]); await Q.frames(60); const free = []; for (let y = 0; y < 8; y++) { const s = [W.p.x, W.p.z]; W.yaw = y * Math.PI / 4; await Q.frames(50, ['KeyW']); free.push(Math.round(Math.hypot(W.p.x - s[0], W.p.z - s[1]))); W.p.set(h[0], h[1] + 1, h[2]); await Q.frames(10); }
    out.push(h + ': walking there from the passage ' + g.r + ', ends ' + flat + ' off and ' + dy + ' up; from the spot itself goes ' + free.join(' ')); }
  return out.join('\\n'); })()`);
console.log(r);
P.done();
