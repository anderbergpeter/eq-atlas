// flood the floor from the zone line, take the two sides of the passage, and walk through from one to the other and back
const W = atlas.walk, a = atlas; const [A, B] = ARG; const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json();
const c = cams.find((x) => x.key === A + '-' + B); const g = Q.world(A, c.at);
await Q.stand(A, g, { world: true, wait: 2500 }); const g0 = W._gate; W._gate = () => {};
W.p.set(g[0], g[1] + 2, g[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(60); const L0 = [W.p.x, W.p.y, W.p.z];
await Q.plan([g[0] + 3000, null, g[2] + 3000], { D: 7, max: 2500, drop: 14 });
const R = Q.reached.map((p) => ({ p, d: Math.hypot(p[0] - L0[0], p[1] - L0[2]) }));
// Q.reached holds [x, z, y]
const far = R.map((r) => ({ x: r.p[0], z: r.p[1], y: r.p[2], d: Math.hypot(r.p[0] - L0[0], r.p[1] - L0[2]) })).filter((r) => r.d > 70 && r.d < 130);
if (!far.length) return `${A}|${B}: nothing reached beyond 70 from the line (reached ${R.length})`;
const ang = (r) => Math.atan2(r.z - L0[2], r.x - L0[0]); let P = null, best = -1;
for (let i = 0; i < far.length; i++) for (let j = i + 1; j < far.length; j++) { let d = Math.abs(ang(far[i]) - ang(far[j])); if (d > Math.PI) d = 2 * Math.PI - d; if (d > best) { best = d; P = [far[i], far[j]]; } }
if (!P || best < 1.5) return `${A}|${B}: the floor from the line leads one way only (spread ${Math.round(best * 57)} deg, ${far.length} cells)`;
const res = [];
for (const [s, t] of [P, [P[1], P[0]]]) {
  await Q.stand(A, [s.x, s.y, s.z], { world: true, wait: 800 }); W.p.set(s.x, s.y + 1.5, s.z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(60);
  await Q.go([t.x, t.y, t.z], { D: 6, max: 60000, tries: 3, tol: 10, ytol: 30, drop: 14 }); res.push(Math.round(Math.hypot(W.p.x - t.x, W.p.z - t.z)));
}
W._gate = g0; const L = (p) => Q.local(A, [p.x, p.y, p.z]).map(Math.round);
return `${A}|${B}: line ${Q.local(A, L0).map(Math.round)}, ends ${L(P[0])} and ${L(P[1])} (${Math.round(best * 57)} deg), left there ${res[0]}, back ${res[1]}`;
