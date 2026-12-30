// plan from a zone-local start to a goal and list the path (no walking): @zoneA @x,y,z @zoneB @x,y,z [@D] [@every]
const [A, pa, B, pb, D, every] = ARG; const P = (s) => s.split(',').map(Number);
await Q.stand(A, P(pa)); const p = await Q.plan(Q.world(B, P(pb)), { D: +D || 6, max: 120000, tol: 12, ytol: 12, drop: 14 });
const L = (q) => { const s = atlas.zoneAt(q[0], q[2]); const l = Q.local('crushbone', q).map(Math.round); return l.join(','); };
return JSON.stringify({ ok: p.ok, short: p.short, n: p.path.length, path: p.path.filter((_, i) => i % (+every || 6) === 0 || i === p.path.length - 1).map(L), start: Q.pos() });
