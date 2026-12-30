// like leg.js, but say where the walker got stuck, and whether one can walk back
const [z, a, b] = ARG, P = (s) => s.split(',').map(Number);
await Q.stand(z, P(a), { wait: 2500 });
const r = await Q.go(Q.world(z, P(b)), { D: 5, max: 90000, tries: 4, tol: 18, drop: 16 });
const stop = Q.pos().local, log = r.log.map((l) => ({ r: l.r, at: l.at?.local, to: l.to && Q.local(z, l.to), ev: (l.ev || []).slice(-2) }));
const back = await Q.go(Q.world(z, P(a)), { D: 5, max: 90000, tries: 4, tol: 18, drop: 16 });
return { r: r.r, stop, log, back: back.r, end: Q.pos().local };
