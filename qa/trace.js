// plan and walk, keeping positions: @zone @x,y,z (start) @zone2 @x,y,z (goal)
const [A, pa, B, pb] = ARG; const P = (s) => s.split(',').map(Number);
await Q.stand(A, P(pa));
const goal = Q.world(B, P(pb)); const p = await Q.plan(goal, { D: 6, max: 90000, ytol: 40, drop: 14 });
const pts = p.path.filter((q, i) => i % 6 === 0 || i === p.path.length - 1).map((q) => Q.local(A, q));
const f = await Q.follow(p.path, { trace: true });
return { ok: p.ok, short: p.short, nodes: p.count, path: pts.slice(-40).map((q) => q.join(',')).join(' | '), walk: f.r, end: Q.pos().local, ev: (f.ev || []).filter((e) => !Array.isArray(e)) };
