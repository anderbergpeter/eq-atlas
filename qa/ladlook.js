// look at a ladder from outside: @zone @index @angle @dist
const a = atlas; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const [s, i] = [ARG[0], +ARG[1]]; const o = a.W.zones[s], l = all[s][i];
const A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
await Q.stand(s, [l[0] + 6, l[1], l[2]]); a.rig.setFree(true); const fr = a.rig.free; const th = +ARG[2] * Math.PI / 180, D = +ARG[3];
const E = [A[0] + Math.cos(th) * D, B[1] + 12, A[2] + Math.sin(th) * D], T = [A[0], (A[1] + B[1]) / 2, A[2]], d = [T[0] - E[0], T[1] - E[1], T[2] - E[2]];
a.cam.position.set(...E); fr.yaw = Math.atan2(-d[0], -d[2]); fr.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); fr.v.set(0, 0, 0); await Q.draw(3500);
return s + ' ' + i;
