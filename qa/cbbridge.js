// straight over each log bridge and back with the real walker; the crossing is at right angles to the water around it. @x,z ...
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk; const out = [];
for (const a of ARG) {
  const [x, z] = a.split(',').map(Number);
  const near = window.__cb.filter((p) => p[2] === -12.1 && Math.hypot(p[0] - x, p[1] - z) < 56);
  let sxx = 0, szz = 0, sxz = 0; for (const p of near) { const u = p[0] - x, v = p[1] - z; sxx += u * u; szz += v * v; sxz += u * v; }
  const along = .5 * Math.atan2(2 * sxz, sxx - szz), nx = -Math.sin(along), nz = Math.cos(along);
  const res = [];
  for (const side of [0, -4, 4]) for (const dir of [1, -1]) {
    const ox = x + Math.cos(along) * side, oz = z + Math.sin(along) * side;
    const from = [ox - nx * 34 * dir, oz - nz * 34 * dir], to = [ox + nx * 34 * dir, oz + nz * 34 * dir];
    await Q.stand(s, [from[0], 0, from[1]]);
    let low = 1e9, high = -1e9, swam = false, i = 0, d = 99;
    for (; i < 200; i++) { const dx = to[0] + w0.off[0] - W.p.x, dz = to[1] + w0.off[1] - W.p.z; d = Math.hypot(dx, dz); if (d < 4) break; W.yaw = Math.atan2(-dx, -dz); W.pitch = 0; await Q.frames(1, ['KeyW']); const y = W.p.y - w0.y; low = Math.min(low, y); high = Math.max(high, y); if (W.swim) swam = true; }
    res.push((side ? 'side ' + side : 'middle') + (dir > 0 ? ' there ' : ' back ') + (d < 4 && !swam && low > -4 ? 'ok' : 'FAIL left ' + Math.round(d) + (swam ? ' swam' : '') + ' at ' + Q.pos().local.join(',')) + ' y ' + Math.round(low) + '..' + Math.round(high));
  }
  out.push(a + ' (water spots ' + near.length + ', crossing ' + Math.round(Math.atan2(nz, nx) * 180 / Math.PI) + ' deg): ' + res.join('; '));
}
return out.join('\n');
