// the path of the way up, from the water: points local x,y,z
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk;
await Q.stand(s, [-280, -16.7, -72]); W.p.set(-280 + w0.off[0], w0.y - 16.7, -72 + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(10);
const p = await Q.plan([-456 + w0.off[0], w0.y - 1, -161 + w0.off[1]], { D: 4, max: 40000, drop: 14, tol: 8, ytol: 6 });
return JSON.stringify({ ok: p.ok, path: p.path.filter((_, i) => i % 5 === 0).map((q) => Q.local(s, q).map(Math.round).join(',')) });
