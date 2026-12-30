window.__f97 = async (from, to) => { const A = atlas, W = A.walk, o = A.W.zones.feerrott; const g = (p) => { const x = o.off[0] + p[0], z = o.off[1] + p[1]; return [x, A.land(x, z) + 5, z]; }; const a = g(from), b = g(to);
  await Q.stand('feerrott', a, { world: true, wait: 3000 }); W._gate = () => {}; await Q.frames(30); const start = Q.local('feerrott', [W.p.x, W.p.y, W.p.z]);
  for (let i = 0; i < 400; i++) { const dx = b[0] - W.p.x, dz = b[2] - W.p.z; if (Math.hypot(dx, dz) < 6) break; W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ['KeyW']); }
  return JSON.stringify({ start, end: Q.local('feerrott', [W.p.x, W.p.y, W.p.z]), left: Math.round(Math.hypot(b[0] - W.p.x, b[2] - W.p.z)), groundAt: [Math.round(a[1] - o.y - 5), Math.round(b[1] - o.y - 5)] }); };
