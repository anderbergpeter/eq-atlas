// how far into Cazic Thule does the floor lead from the Feerrott side, and back?
const W = atlas.walk, a = atlas; const s = Q.world('feerrott', [-20, 57, 1380]);
await Q.stand('feerrott', s, { world: true, wait: 2500 }); const g0 = W._gate; W._gate = () => {}; W.p.set(s[0], s[1], s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(120);
const at = () => `feerrott ${Q.local('feerrott', [W.p.x, W.p.y, W.p.z]).map(Math.round)} = cazicthule ${Q.local('cazicthule', [W.p.x, W.p.y, W.p.z]).map(Math.round)}`; const out = ['start ' + at()];
const z = Q.local('cazicthule', [W.p.x, W.p.y, W.p.z]);
await Q.plan([...Q.world('cazicthule', [z[0] + 2000, 0, 0]).slice(0, 1), null, Q.world('cazicthule', [0, 0, 0])[2]], { D: 7, max: 9000, drop: 14 });
const R = Q.reached.map((p) => Q.local('cazicthule', [p[0], p[2], p[1]])); const xs = R.map((p) => p[0]), zs = R.map((p) => p[2]), ys = R.map((p) => p[1]);
out.push(`flood ${R.length} cells: x ${Math.round(Math.min(...xs))}..${Math.round(Math.max(...xs))}, y ${Math.round(Math.min(...ys))}..${Math.round(Math.max(...ys))}, z ${Math.round(Math.min(...zs))}..${Math.round(Math.max(...zs))} (cazicthule)`);
for (const t of [[200, 12, -60]]) { const g = Q.world('cazicthule', t); await Q.go(g, { D: 6, max: 60000, tries: 3, tol: 10, ytol: 30, drop: 14 }); out.push(`to ${t}: left ${Math.round(Math.hypot(W.p.x - g[0], W.p.z - g[2]))}, at ${at()}`); }
const h = Q.world('feerrott', [-20, 47, 1380]); for (let i = 0; i < 3; i++) await Q.go(h, { D: 6, max: 90000, tries: 3, tol: 10, ytol: 30, drop: 14 }); out.push(`back out: left ${Math.round(Math.hypot(W.p.x - h[0], W.p.z - h[2]))}, at ${at()}`);
W._gate = g0; return out.join('\n');
