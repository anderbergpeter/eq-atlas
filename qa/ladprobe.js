// one ladder, slowly: @zone @index  (approach from 8 sides, climb to 3/4, then Back; print the way)
const W = atlas.walk; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const [s, i] = [ARG[0], +ARG[1]]; const o = atlas.W.zones[s], l = all[s][i];
const A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
await Q.stand(s, [l[0] + 6, l[1], l[2]]);
const off = () => { const t = Math.max(0, Math.min(1, (W.p.y - A[1]) / (B[1] - A[1]))); return Math.round(Math.hypot(A[0] + (B[0] - A[0]) * t - W.p.x, A[2] + (B[2] - A[2]) * t - W.p.z) * 10) / 10; };
const out = [s + ' ' + i + ' height ' + Math.round(B[1] - A[1]) + ' lean ' + Math.round(Math.hypot(B[0] - A[0], B[2] - A[2]))];
for (let k = 0; k < 8; k++) {
  const th = k * Math.PI / 4, x = A[0] + Math.cos(th) * 6, z = A[2] + Math.sin(th) * 6; await Q.gather(x, z, 20); let fl = W.floor(x, z, A[1] + 8); const y = Math.abs(fl - A[1]) < 10 ? fl : A[1];
  W.rung = null; W.p.set(x, y + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = Math.atan2(-(A[0] - x), -(A[2] - z)); await Q.frames(10);
  const want = A[1] + (B[1] - A[1]) * .75; let n = 0; const up = []; for (; n < 400; n++) { await Q.frames(1, ['KeyW']); if (n % 8 === 0) up.push(Math.round(W.p.y - A[1]) + (W.rung ? '' : W.ground ? 'g' : 'a') + '/' + off()); if (W.rung && W.p.y >= want) break; }
  if (!(W.rung && W.p.y >= want)) { out.push(k + ': no, ' + up.slice(-4).join(' ')); continue; }
  const down = []; for (n = 0; n < 400 && W.rung; n++) { await Q.frames(1, ['KeyS']); if (n % 8 === 0) down.push(Math.round(W.p.y - A[1]) + '/' + off()); }
  out.push(k + ': from ' + Math.round(want - A[1]) + ' down ends ' + Math.round(W.p.y - A[1]) + '/' + off() + (W.ground ? ' on ground' : ' free') + (W.water(W.p) - W.p.y > 4 ? ' in water' : '') + ' [' + down.slice(0, 12).join(' ') + ']');
  if (k >= 3) break;
}
return out.join('\n');
