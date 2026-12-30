// swim at each ladder from water 10..22 away, three ways of pressing; how near one gets and how high
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk; const out = [];
for (const a of ARG) { const [x, z] = a.split(',').map(Number);
  const from = window.__cb.filter((p) => p[2] === -12.1).map((p) => [Math.hypot(p[0] - x, p[1] - z), p]).filter((q) => q[0] > 9 && q[0] < 26).sort((p, q) => p[0] - q[0]).filter((_, i, A) => i % Math.max(1, Math.floor(A.length / 4)) === 0).slice(0, 4);
  let near = 1e9, high = -99, moved = 0, up = false;
  for (const [, p] of from) { for (const keys of [['KeyW', 'Space'], ['KeyW'], ['KeyW', 'ShiftLeft', 'Space']]) {
      await Q.stand(s, [p[0], -16.7, p[1]]); W.p.set(p[0] + w0.off[0], w0.y - 16.7, p[1] + w0.off[1]); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(8); const s0 = W.p.clone();
      for (let i = 0; i < 200 && !up; i++) { const dx = x + w0.off[0] - W.p.x, dz = z + w0.off[1] - W.p.z; if (Math.hypot(dx, dz) > 2) W.yaw = Math.atan2(-dx, -dz); W.pitch = .35; await Q.frames(1, i % 30 < 20 ? keys : ['KeyW']); near = Math.min(near, Math.hypot(dx, dz)); moved = Math.max(moved, W.p.distanceTo(s0)); const y = W.p.y - w0.y; high = Math.max(high, y); if (W.ground && !W.swim && y > -3) up = true; } } }
  out.push(a + ': starts ' + from.length + ' moved ' + Math.round(moved) + ' nearest ' + Math.round(near) + ' highest ' + Math.round(high * 10) / 10 + (up ? ' UP' : ' not up'));
}
return out.join('\n');
