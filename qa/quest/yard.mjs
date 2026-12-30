import { page } from './lib.mjs';
const P = await page();
const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'paineel', A = window.atlas; await Q.stand(z, [-658, -42, -1059]);
  const floor = []; for (let zz = -1050; zz >= -1105; zz -= 5) { const row = []; for (let x = -678; x <= -638; x += 5) { const [X, Y, Z] = Q.world(z, [x, -34, zz]); await Q.gather(X, Z, 5); const f = W.floor(X, Z, Y) - A.W.zones[z].y; row.push(f < -500 ? '.' : Math.round(f)); } floor.push(zz + ': ' + row.join(' ')); }
  W.yaw = 0; W.pitch = -.3; W._look(0); await Q.draw(2500); return floor; })()`);
console.log(r.join ? r.join('\n') : r); await P.shot('yard'); P.done();
