// from a spot to another and perhaps back: @zoneA @x,y,z @zoneB @x,y,z [@back] [@D]   (zone-local; y may be "-")
const [A, pa, B, pb, back, D] = ARG; const P = (s) => s.split(',').map((v) => v === '-' ? null : +v);
const from = P(pa), to = P(pb); const W = atlas.walk;
const ground = async (s, p) => { const w = Q.world(s, [p[0], p[1] ?? 0, p[2]]); if (p[1] == null) { W.stop(); atlas.ground(); atlas.rig.setFree(false); atlas.rig.fly(w[0], w[2], 120, { dur: 0 }); await Q.draw(2000); await atlas.walk._ready(w[0], w[2]); await Q.gather(w[0], w[2], 20); w[1] = Math.max(atlas.land(w[0], w[2]), W.floor(w[0], w[2], 1e5)); } return w; };
const wa = await ground(A, from), wb = await ground(B, to);
const out = { start: (await Q.stand(A, wa, { world: true })).local };
const G = async (t) => { const r = Q.tell(await Q.go(t, { D: +D || 8, max: 90000, tries: 4, tol: 12, ytol: 30, drop: 14 })); r.end = Q.pos(); return r; };
out.there = await G(wb); if (back === 'back') out.back = await G(wa);
return out;
