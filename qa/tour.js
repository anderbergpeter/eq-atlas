// walk in one zone from a spot to others (zone-local "x,z" or "x,y,z"): @zone @from @to...
const [s, ...pts] = ARG; const W = atlas.walk; const P = (t) => t.split(',').map(Number);
const at = async (t) => { const p = P(t); if (p.length === 3) return Q.world(s, p); const w = Q.world(s, [p[0], 0, p[1]]); await Q.gather(w[0], w[2], 8); w[1] = atlas.land(w[0], w[2]); return w; };
const first = P(pts[0]); const fw = Q.world(s, [first[0], 0, first[first.length - 1]]); await Q.air(fw[0], fw[2], 300, 1, 0, 2500); await atlas.walk._ready(fw[0], fw[2]);
const out = [(await Q.stand(s, await at(pts[0]), { world: true })).local.join(',')];
for (const t of pts.slice(1)) { await Q.draw(300); const g = await at(t); const r = Q.tell(await Q.go(g, { D: 8, max: 90000, tries: 4, tol: 14, ytol: 60, drop: 20 })); out.push([t, r.r, 'walked ' + r.total, r.r === 'there' ? '' : 'left ' + r.left + ' at ' + Q.pos().local.join(',')].join(' ')); }
return out.join('\n');
