const W = atlas.walk; await Q.stand('skyshrine', [780, 0.1, 240]);
const p = await Q.plan(Q.world('skyshrine', [318, 45, -582]), { D: 5, max: 90000, tol: 10, ytol: 6, drop: 30 });
const L = p.path.map((q) => Q.local('skyshrine', q));
const jumps = []; for (let i = 1; i < L.length; i++) if (Math.abs(L[i][1] - L[i - 1][1]) > 6) jumps.push([L[i - 1], L[i]]);
return { ok: p.ok, n: L.length, end: L.slice(-25).map((q) => q.join(',')).join(' | '), jumps: jumps.slice(-12) };
