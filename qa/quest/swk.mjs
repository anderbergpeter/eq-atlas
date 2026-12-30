import { page } from './lib.mjs';
const P = await page();
for (const at of [[350, -30, -470], [354, -42, -230]]) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'qrg', at = ${JSON.stringify(at)}; let far = [];
    for (let k = 0; k < 16; k++) for (const pitch of [-.3, 0, .5]) { await Q.stand(z, at, { wait: 100 }); const yaw = k * Math.PI / 8; for (let i = 0; i < 40; i++) { W.yaw = yaw + (i % 8 > 5 ? .5 : 0); W.pitch = pitch; await Q.frames(10, i % 10 === 9 ? ['KeyW', 'Space'] : ['KeyW']); } const l = Q.local(z, [W.p.x, W.p.y, W.p.z]); far.push([Math.round(Math.hypot(l[0] - at[0], l[2] - at[2])), l.map(Math.round).join()]); }
    far.sort((a, b) => b[0] - a[0]); return far.slice(0, 4); })()`);
  console.log(at.join(), JSON.stringify(r));
}
P.done();
