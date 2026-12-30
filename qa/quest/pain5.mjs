import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q; await Q.stand('paineel', [-658, -42, -1059]); Q.look(); await Q.draw(2000); })()`);
for (const [n, eye, to] of [['a', [-658, -15, -1045], [-658, -40, -1085]], ['b', [-640, -10, -1105], [-658, -40, -1075]], ['c', [-657, 30, -1078], [-658, -42, -1079]]]) { await P.ev(`(async () => { await Q.eye('paineel', ${JSON.stringify(eye)}, ${JSON.stringify(to)}); await Q.draw(3000); })()`); await P.shot('pain-plate-' + n); }
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; const rows = []; for (let z = -1055; z >= -1105; z -= 4) { let s = z + ' '; for (let x = -680; x <= -636; x += 4) { const w = Q.world('paineel', [x, -40, z]); W.gather(w[0], w[2], 12); const f = W.floor(w[0], w[2], w[1] + 3); s += f < -1e8 ? ' . ' : String(Math.round(f - 16)).padStart(4); } rows.push(s); } return rows.join('\\n'); })()`));
P.done();
