// where the walker's tests get up over the edge of the ditch (from below y -3 to above), from water spots of both stretches
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk; const hits = [];
for (const p of [[-152, -304], [-632, 264]]) {
  await Q.stand(s, [p[0], -16.7, p[1]]); W.p.set(p[0] + w0.off[0], w0.y - 16.7, p[1] + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(10);
  await Q.plan([W.p.x + 5000, null, W.p.z], { D: 4, max: 25000, drop: 14, edge: (n, x, f, z) => { if (n.y - w0.y <= -3 && f - w0.y > -3) hits.push([Math.round(n.x - w0.off[0]), Math.round(n.y - w0.y), Math.round(n.z - w0.off[1]), Math.round(x - w0.off[0]), Math.round(f - w0.y), Math.round(z - w0.off[1])]); } });
}
const cl = []; for (const h of hits) { let c = cl.find((c) => Math.hypot(c.at[0] - h[0], c.at[2] - h[2]) < 40); if (!c) cl.push(c = { at: h.slice(0, 3), to: h.slice(3), n: 0, lows: [] }); c.n++; if (h[1] < c.at[1]) { c.at = h.slice(0, 3); c.to = h.slice(3); } }
window.__edge = cl; return JSON.stringify(cl.map((c) => [c.at.join(' '), c.to.join(' '), c.n]));
