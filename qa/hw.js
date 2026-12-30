// one hidden wall: which way does it face, what does one see from each side, and can one walk through both ways?
window.__hw = {};
window.__hwprep = async (zone, mn, mx) => { const A = atlas, W = A.walk, o = A.W.zones[zone]; const c = [0, 1, 2].map((i) => (mn[i] + mx[i]) / 2); const P = Q.world(zone, c);
  A.walk.stop(); await Q.idle(); await Q.stand(zone, [c[0], mn[1] + 1, c[2]]); for (let t = 0; t < 600 && !W.gather(P[0], P[2], 50); t++) await new Promise((r) => setTimeout(r, 10));
  const w = Q.world(zone, mn), v = Q.world(zone, mx); let best = 0, N = null;
  for (let j = 0, q = 0; j < W.n; j++, q += 12) { if (W.K[j] !== 10) continue; const T = W.T; const cx = (T[q] + T[q + 3] + T[q + 6]) / 3, cy = (T[q + 1] + T[q + 4] + T[q + 7]) / 3, cz = (T[q + 2] + T[q + 5] + T[q + 8]) / 3; if (cx < w[0] - 1 || cx > v[0] + 1 || cy < w[1] - 1 || cy > v[1] + 1 || cz < w[2] - 1 || cz > v[2] + 1) continue; const ux = T[q + 3] - T[q], uy = T[q + 4] - T[q + 1], uz = T[q + 5] - T[q + 2], vx = T[q + 6] - T[q], vy = T[q + 7] - T[q + 1], vz = T[q + 8] - T[q + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, a = Math.hypot(nx, ny, nz); if (a > best && Math.abs(ny) < a * .5) { best = a; N = [nx / Math.hypot(nx, nz), nz / Math.hypot(nx, nz)]; } }
  if (!N) return JSON.stringify({ zone, none: 'no passable triangle found' });
  W._gate = () => {}; const walk = [];
  for (const s of [1, -1]) { let done = false; for (const d of [8, 5, 12]) { const x = P[0] + N[0] * d * s, z = P[2] + N[1] * d * s, f = W.floor(x, z, w[1] + 7); if (f < -1e8) continue; const tx = P[0] - N[0] * d * s, tz = P[2] - N[1] * d * s;
      W.p.set(x, f + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; await Q.frames(15); const from = W.p.clone();
      for (let i = 0; i < 90; i++) { if (Math.hypot(tx - W.p.x, tz - W.p.z) < 2) break; W.yaw = Math.atan2(-(tx - W.p.x), -(tz - W.p.z)); await Q.frames(1, ['KeyW']); }
      const past = ((W.p.x - P[0]) * N[0] + (W.p.z - P[2]) * N[1]) * s; walk.push({ side: s, through: past < -1.5, past: +(-past).toFixed(1), fell: Math.round(from.y - W.p.y) }); done = true; break; }
    if (!done) walk.push({ side: s, noFloor: true }); }
  __hw.P = P; __hw.N = N; __hw.d = Math.min(36, Math.max(14, Math.max(mx[0] - mn[0], mx[2] - mn[2], mx[1] - mn[1]) * .9)); __hw.eye = Math.min(P[1] + 3, w[1] + 8); __hw.zone = zone;
  return JSON.stringify({ zone, N: N.map((x) => +x.toFixed(2)), walk }); };
window.__hwcam = async (s, show) => { const { P, N, d, eye } = __hw; atlas.walk.stop(); await Q.cam([P[0] + N[0] * d * s, eye, P[2] + N[1] * d * s], [P[0], eye - 1, P[2]], 2500); if (atlas.ui.bV && (atlas.ui.bV.getAttribute('aria-pressed') === 'true') !== !!show) atlas.ui.bV.click(); atlas.frame(); atlas.frame(); return atlas.ui.bV?.getAttribute('aria-pressed'); };
