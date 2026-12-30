// walk from a little inside zone A to a little inside zone B, replanning as often as it helps
const W = atlas.walk, a = atlas; const [A, B] = ARG; const t0 = performance.now();
const e = a.exits.find((x) => x.a === A && x.b === B), f = a.exits.filter((x) => x.a === B && x.b === A).sort((p, q) => Math.hypot(p.x - e.x, p.z - e.z) - Math.hypot(q.x - e.x, q.z - e.z))[0];
let ux = f.x - e.x, uz = f.z - e.z; let l = Math.hypot(ux, uz); if (l < 30) { ux = a.W.zones[B].off[0] - a.W.zones[A].off[0]; uz = a.W.zones[B].off[1] - a.W.zones[A].off[1]; l = Math.hypot(ux, uz); } ux /= l; uz /= l;
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; await Q.frames(150);
const goal = [f.x, f.y, f.z]; let best = 1e9, stall = 0, at = null, steps = 0; const start = [W.p.x, W.p.y, W.p.z];
while (performance.now() - t0 < 200000 && stall < 3) {
  const r = await Q.go(goal, { D: 8, max: 90000, tries: 3, tol: 20, ytol: 40, drop: 14 }); steps++;
  const d = Math.hypot(W.p.x - goal[0], W.p.z - goal[2]); if (d < 60) { best = d; break; } if (d < best - 20) { best = d; stall = 0; } else stall++; at = [W.p.x, W.p.y, W.p.z];
}
W._gate = g; const L = (p) => Q.local(A, p).map(Math.round);
return `${A}>${B}: ${best < 60 ? 'WALKED' : 'stopped'} left=${Math.round(best)} of ${Math.round(Math.hypot(goal[0] - start[0], goal[2] - start[2]))} start ${L(start)} sign ${L([e.x, e.y, e.z])} now ${L([W.p.x, W.p.y, W.p.z])} goal ${L(goal)} steps ${steps}`;
