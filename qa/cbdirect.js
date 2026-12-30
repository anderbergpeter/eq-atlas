// staying down in the ditch (no higher than y -3): where can one step up onto the bank? then try each with the real walker
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk; const hits = [], reach = [];
for (const p of [[-152, -304], [168, -104], [-632, 264], [-291, -49]]) {
  await Q.stand(s, [p[0], -16.7, p[1]]); W.p.set(p[0] + w0.off[0], w0.y - 16.7, p[1] + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(10);
  await Q.plan([W.p.x + 5000, null, W.p.z], { D: 4, max: 25000, drop: 14, cap: w0.y - 3, edge: (n, x, f, z) => hits.push({ at: [n.x, n.y, n.z], to: [x, f, z] }) });
  const R = Q.reached.map((q) => [Math.round(q[0] - w0.off[0]), Math.round(q[1] - w0.off[1])]); reach.push([p.join(','), R.length, Math.min(...R.map((q) => q[0])), Math.max(...R.map((q) => q[0])), Math.min(...R.map((q) => q[1])), Math.max(...R.map((q) => q[1]))]);
}
const cl = []; for (const h of hits) { let c = cl.find((c) => Math.hypot(c.h[0].at[0] - h.at[0], c.h[0].at[2] - h.at[2]) < 30); if (!c) cl.push(c = { h: [] }); c.h.push(h); }
const out = [];
for (const c of cl) { let ok = null, high = -99; const L = c.h.sort((a, b) => b.at[1] - a.at[1]).filter((_, i, A) => i % Math.max(1, Math.floor(A.length / 5)) === 0).slice(0, 5);
  for (const h of L) { await W.app.walk._ready(h.at[0], h.at[2]); await Q.gather(h.at[0], h.at[2], 20); W.p.set(h.at[0], h.at[1] + .1, h.at[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(12);
    for (let i = 0; i < 90; i++) { W.yaw = Math.atan2(-(h.to[0] - h.at[0]), -(h.to[2] - h.at[2])); await Q.frames(1, i % 20 < 4 ? ['KeyW', 'Space'] : ['KeyW']); const y = W.p.y - w0.y; if (W.ground && !W.swim) high = Math.max(high, y); if (high > -3) break; }
    if (high > -3) { ok = Q.local(s, h.at).map(Math.round).join(' '); break; } }
  out.push((ok ? 'UP from ' + ok : 'no ' + Q.local(s, c.h[0].at).map(Math.round).join(' ')) + ' (' + c.h.length + ')');
}
return JSON.stringify({ reach, out });
