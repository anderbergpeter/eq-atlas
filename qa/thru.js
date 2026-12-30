// walk and jump from one side of a wall to the other, in one zone's own coordinates
window.__thru = async (zone, list) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)), Z = A.W.zones[zone], out = {};
  const L = () => Q.local(zone, [W.p.x, W.p.y, W.p.z]).map(Math.round);
  for (const [n, a, b] of list) { await Q.stand(zone, a, { wait: 2500 }); const wx = Z.off[0] + a[0], wz = Z.off[1] + a[2]; for (let i = 0; i < 60 && !W.gather(wx, wz, 60); i++) await s(100);
    for (const [dir, from, to] of [['in', a, b], ['back', b, a]]) { W.p.set(Z.off[0] + from[0], Z.y + from[1] + .5, Z.off[1] + from[2]); W.v.set(0, 0, 0); W.swim = false; W.rung = null; W.ground = false; W.from = null; W.hold = null; W.safe = W.p.clone(); W.pitch = 0; await Q.frames(15); const s0 = L(); const tx = Z.off[0] + to[0], tz = Z.off[1] + to[2]; let got = false, best = 1e9;
      for (let i = 0; i < 260; i++) { const dx = tx - W.p.x, dz = tz - W.p.z, d = Math.hypot(dx, dz); best = Math.min(best, d); if (d < 4) { got = true; break; } W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, i > 100 && i % 24 < 5 ? ['KeyW', 'Space'] : ['KeyW']); }
      out[n + ' ' + dir] = [s0.join(' '), L().join(' '), got ? 'through' : 'STOP', Math.round(best)]; } }
  return out; };
