import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(() => { const e = atlas.mobs.list.find((x) => x.id === 'a-drunkard'); return JSON.stringify({ loc: e.loc, hidden: e.hidden, stand: e.stand, at: e.at && Q.local('gfaydark', [e.at.x, e.at.y, e.at.z]).map(Math.round), note: e.note }); })()`));
const low = [[-329, 74, -414], [-269, 74, -352], [-274, 74, -326], [-241, 74, -311], [-464, 74, -414], [-520, 74, -286], [-542, 74, -322], [-373, 74, -420]], high = [[-390, 158, -431], [-245, 158, -411], [-338, 158, -428], [-373, 74, -420]];
console.log(await P.ev(`(async () => { const Q = window.Q, out = []; const t0 = Date.now();
  for (const [name, start, list] of [['high', [-338, 158, -428], ${JSON.stringify(high)}], ['low', [-373, 74, -420], ${JSON.stringify(low)}]]) { await Q.stand('gfaydark', start); out.push(name + ' start ' + JSON.stringify(Q.pos().local));
    for (const p of list) { const r = await Q.go(Q.world('gfaydark', p), { D: 4, max: 40000 }); out.push('  to ' + p + ': ' + (r?.r || r?.ok) + ' now ' + JSON.stringify(Q.pos().local)); window.__log = out.join('\\n'); if (Date.now() - t0 > 300000) return window.__log; } }
  return out.join('\\n'); })()`));
await P.shot('kel-walk'); P.done();
