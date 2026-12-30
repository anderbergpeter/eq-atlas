// long way allowed: @from-zone @x,y,z @to-zone @x,y,z ; tells length, highest point and steepest stretch
const [A, pa, B, pb] = ARG; const P = (s) => s.split(',').map(Number); const Y = atlas.W.zones.wakening.y;
await Q.stand(A, P(pa)); const g = Q.world(B, P(pb));
const r = await Q.go(g, { D: 16, max: 150000, tries: 4, tol: 24, ytol: 40, drop: 24, greed: 1.3 });
const p = Q.pos(); return { r: r.r, walked: r.total, left: r.left, end: p.local, zone: p.zone };
