// an outdoor passage, both ways: @a @b [@D]
const [A, B, D] = ARG; const e = atlas.exits.find((x) => x.a === A && x.b === B && x.k !== 'boat'), f = atlas.exits.find((x) => x.a === B && x.b === A && x.k !== 'boat');
const out = { straight: Math.round(Math.hypot(e.x - f.x, e.z - f.z)), drop: Math.round(f.y - e.y) };
out.start = (await Q.stand(A, [e.x, e.y, e.z], { world: true })).local;
const t0 = performance.now();
out.there = Q.tell(await Q.go([f.x, f.y, f.z], { D: +D || 8, max: 90000, tries: 5, tol: 14, ytol: 30, drop: 14 }));
out.there.end = Q.pos();
out.t1 = Math.round((performance.now() - t0) / 1000);
if (out.there.r === 'there') { out.back = Q.tell(await Q.go([e.x, e.y, e.z], { D: +D || 8, max: 90000, tries: 5, tol: 14, ytol: 30, drop: 14 })); out.back.end = Q.pos(); }
out.t2 = Math.round((performance.now() - t0) / 1000);
return out;
