// walk between two local points of a zone: @zone @x,y,z @x,y,z
const [z, a, b] = ARG, P = (s) => s.split(',').map(Number);
await Q.stand(z, P(a), { wait: 2500 }); const s = Q.pos().local;
const r = await Q.go(Q.world(z, P(b)), { D: 5, max: 90000, tries: 4, tol: 18, drop: 16 });
return { from: s, to: P(b), r: r.r, left: r.left, dy: r.dy, end: Q.pos().local, log: r.log.map((l) => l.plan || 'nopath ' + l.noPath) };
