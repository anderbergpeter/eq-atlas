// flood the stream with the walker's own tests from every water spot not yet reached: does each stretch have a way up onto dry ground (y > -3)?
const W = atlas.walk, s = 'crushbone', w0 = atlas.W.zones[s]; const pts = window.__cb.filter((p) => p[2] === -12.1);
const seen = new Set(), comps = []; const k = (x, z) => Math.round(x / 8) + ',' + Math.round(z / 8);
for (const p of pts) {
  if (seen.has(k(p[0], p[1])) || comps.length >= 12) continue;
  await Q.stand(s, [p[0], -16.7, p[1]]); W.p.set(p[0] + w0.off[0], w0.y - 16.7, p[1] + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(10);
  await Q.plan([W.p.x + 5000, null, W.p.z], { D: 4, max: 25000, drop: 14 });
  const R = Q.reached.map((q) => [q[0] - w0.off[0], q[1] - w0.off[1], q[2] - w0.y]);
  const dry = R.filter((q) => q[2] > -3); const wet = R.filter((q) => q[2] <= -10);
  for (const q of wet) for (const [a, b] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]]) seen.add(k(q[0] + a, q[1] + b));
  seen.add(k(p[0], p[1]));
  const bb = (L) => L.length ? [Math.min(...L.map((q) => q[0])), Math.max(...L.map((q) => q[0])), Math.min(...L.map((q) => q[1])), Math.max(...L.map((q) => q[1]))].map(Math.round) : null;
  comps.push({ from: [p[0], p[1]], reached: R.length, wet: wet.length, wetBox: bb(wet), dry: dry.length, dryBox: bb(dry) });
}
return JSON.stringify({ comps, unreached: pts.filter((p) => !seen.has(k(p[0], p[1]))).length });
