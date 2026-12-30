import { page } from './lib.mjs';
const P = await page();
for (const [n, at] of [['a', [350, -30, -470]], ['b', [300, -9, -462]], ['c', [518, -36, -138]]]) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'qrg'; await Q.stand(z, ${JSON.stringify(at)}, { wait: 1500 }); const s = Q.pos(); await Q.plan(Q.world(z, [25, 300, -145]), { D: 4, max: 12000, tol: 1, ytol: 1 }); const L = Q.reached.map(([X, Zz, Y]) => Q.local(z, [X, Y, Zz]));
    W.yaw = 1.57; W.pitch = 0; W._look(0); await Q.draw(2000); return { stands: s.local.map(Math.round).join(), swim: s.swim, n: L.length, x: [Math.round(Math.min(...L.map((l) => l[0]))), Math.round(Math.max(...L.map((l) => l[0])))], z: [Math.round(Math.min(...L.map((l) => l[2]))), Math.round(Math.max(...L.map((l) => l[2])))], y: [Math.round(Math.min(...L.map((l) => l[1]))), Math.round(Math.max(...L.map((l) => l[1])))] }; })()`);
  console.log(n, at.join(), JSON.stringify(r)); await P.shot('cave-' + n);
}
P.done();
