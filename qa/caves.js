// walk from a cave city's way in to places spread over it: @zone @first @last
const [z, a0, a1] = ARG, d = await (await fetch('data/maps/' + z + '.json')).json(), L = d.labels;
const ent = L.filter((l) => /^to /i.test(l[l.length - 1])), ch = ent.slice(), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
while (ch.length < ent.length + 9) { let b = null, bd = -1; for (const l of L) { if (ch.includes(l)) continue; const m = Math.min(...ch.map((c) => dist(l, c))); if (m > bd) { bd = m; b = l; } } ch.push(b); }
const goals = ch.slice(ent.length).slice(+a0, +a1), e = ent[0], out = [];
// a sign on the map is [x, z, floor]
for (const g of goals) {
  await Q.stand(z, [e[0], e[2], e[1]], { wait: 2500 });
  const start = Q.pos().local, t0 = performance.now();
  const r = await Q.go(Q.world(z, [g[0], g[2], g[1]]), { D: 5, max: 90000, tries: 4, tol: 18, drop: 16 });
  const end = Q.pos();
  out.push({ to: g[g.length - 1].slice(0, 24), goal: [g[0], g[2], g[1]].map(Math.round), from: start.map(Math.round), r: r.r, left: r.left, dy: r.dy, end: end.local?.map(Math.round), zone: end.zone, s: Math.round((performance.now() - t0) / 1000) });
  if (performance.now() > 0 && out.reduce((n, x) => n + x.s, 0) > 200) break;
}
return out;
