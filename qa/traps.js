// jump about along a road and look for places one cannot get out of. First call plans and keeps the road:
//   plan: @plan @name @zoneA @x,y,z @zoneB @x,y,z      then: @run @name @from @to   (indices of road samples)
const W = atlas.walk; const store = (window.__roads ||= {});
if (ARG[0] === 'plan') {
  const [, name, A, pa, B, pb] = ARG; const P = (s) => s.split(',').map((v) => v === '-' ? null : +v);
  const g = async (s, p) => { const w = Q.world(s, [p[0], p[1] ?? 0, p[2]]); if (p[1] == null) { await Q.gather(w[0], w[2], 30); w[1] = atlas.land(w[0], w[2]); } return w; };
  const wa = await g(A, P(pa)), wb = await g(B, P(pb));
  await Q.stand(A, wa, { world: true });
  let path = [], at = [W.p.x, W.p.y, W.p.z];
  for (let leg = 0; leg < 5; leg++) { const r = await Q.plan(wb, { D: 8, max: 90000, tol: 12, ytol: 30, drop: 14 }); path = path.concat(r.path); if (r.ok || r.path.length < 2) break; const e = r.path[r.path.length - 1]; W.p.set(e[0], e[1], e[2]); W.safe = W.p.clone(); }
  const samples = [path[0]]; let d = 0; for (let i = 1; i < path.length; i++) { d += Math.hypot(path[i][0] - path[i - 1][0], path[i][2] - path[i - 1][2]); if (d >= 20) { samples.push(path[i]); d = 0; } }
  store[name] = { zone: A, samples, path };
  const loc = (p) => Q.local(B, p).map(Math.round).join(',');
  return name + ': path ' + path.length + ' points, ' + samples.length + ' samples, from ' + loc(path[0]) + ' to ' + loc(path[path.length - 1]) + ', end short of goal ' + Math.round(Math.hypot(path[path.length - 1][0] - wb[0], path[path.length - 1][2] - wb[2]));
}
const [, name, i0, i1] = ARG; const R = store[name]; if (!R) return 'no road ' + name; const out = []; let tried = 0;
const under = () => { const h = W.land(W.p.x, W.p.z, W.p.y); return h > W.p.y + 4 ? Math.round(h - W.p.y) : 0; };
const put = async (x, y, z, yaw) => { W.rung = null; W.p.set(x, y + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = yaw; await Q.frames(12); };
const escape = async () => { const p0 = W.p.clone(); let far = 0; for (let k = 0; k < 8 && far < 14; k++) { W.p.copy(p0); W.v.set(0, 0, 0); W.yaw = k * Math.PI / 4; for (let n = 0; n < 40; n++) await Q.frames(1, ['KeyW', ...(n % 20 < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); } W.p.copy(p0); W.v.set(0, 0, 0); return Math.round(far); };
for (let i = +i0; i < Math.min(+i1, R.samples.length); i++) {
  const s = R.samples[i], n = R.samples[i + 1] || R.samples[i - 1]; let ux = n[0] - s[0], uz = n[2] - s[2]; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
  for (const side of [0, 9, -9, 18, -18]) {
    const x = s[0] - uz * side, z = s[2] + ux * side; await Q.gather(x, z, 30);
    let f = Math.max(W.floor(x, z, s[1] + 5), W.land(x, z, s[1])); if (!(f > s[1] - 8)) continue;
    let found = false;
    for (let k = 0; k < 8 && !found; k++) {
      await put(x, f, z, k * Math.PI / 4); if (!W.ground || under()) continue; const start = W.p.clone(), safe0 = W.p.clone(); tried++;
      for (let t = 0; t < 60; t++) await Q.frames(1, ['KeyW', ...(t % 22 < 5 ? ['Space'] : [])]);
      for (let t = 0; t < 45; t++) await Q.frames(1);
      const u = under(), low = start.y - W.p.y, head = W.over(W.p.x, W.p.z, W.p.y + .5)[0] - W.p.y;
      if (!(u || low > 7 || !W.ground && !W.swim || head < 3.8)) continue;
      const end = W.p.clone(), g = W.ground, far = await escape();
      if (u || far < 14) { found = true; out.push({ i, side, heading: k * 45, from: Q.local(R.zone, [start.x, start.y, start.z]).map(Math.round), to: Q.local(R.zone, [end.x, end.y, end.z]).map(Math.round), world: [end.x, end.y, end.z].map(Math.round), startWorld: [start.x, start.y, start.z].map(Math.round), under: u, ground: g, far, head: Math.round(head * 10) / 10 }); }
    }
  }
}
return JSON.stringify({ tried, found: out.length, out: out.slice(0, 25) });
