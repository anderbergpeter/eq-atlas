const s = await Q.stand('wakening', [4700, -195, 650]); const g = Q.world('kael', [-2900, -383, 130]);
const p = await Q.plan(g, { D: 8, max: 90000, ytol: 30, drop: 14, tol: 12 }); const L = p.path.map((q) => Q.local('wakening', q));
return { start: s, ok: p.ok, short: p.short, path: L.filter((q, i) => i % 8 === 0).slice(0, 30).map((q) => q.map(Math.round).join(',')).join(' | ') };
