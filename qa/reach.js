// is there any way on foot to a point? plan only, with room to search: @zone @x,y,z(start) @x,y,z(goal)
const [z, a, b] = ARG, P = (s) => s.split(',').map(Number);
await Q.stand(z, P(a), { wait: 2500 });
const g = await Q.plan(Q.world(z, P(b)), { D: 4, max: 250000, tol: 10, ytol: 6, drop: 16 });
const end = g.path.length ? Q.local(z, g.path[g.path.length - 1]).map(Math.round) : null;
return { ok: g.ok, short: g.short, nodes: g.count, nearest: end };
