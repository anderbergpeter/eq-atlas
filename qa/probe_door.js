// walk straight at a passage from points round it: @zone @wx @wy @wz  [@r]; tells the closest one gets and whether it lets one through
const [s, x, y, z, r] = ARG; const X = +x, Y = +y, Z = +z, R = +r || 40, W = atlas.walk; const out = [];
for (let k = 0; k < 8; k++) {
  const a = k * Math.PI / 4, p = [X + Math.cos(a) * R, Y, Z + Math.sin(a) * R];
  await Q.stand(s, Q.local(s, p)); const m0 = atlas.mode + atlas.zoneIn; let near = 1e9, at = null;
  const st = Q.pos();
  for (let n = 0; n < 100; n++) { if (W.hold || atlas.busy || atlas.mode + atlas.zoneIn !== m0) break; W.yaw = Math.atan2(-(X - W.p.x), -(Z - W.p.z)); await Q.frames(1, n % 30 > 26 ? ['KeyW', 'Space'] : ['KeyW']); const d = Math.hypot(W.p.x - X, W.p.z - Z); if (d < near) { near = d; at = Q.pos().local; } }
  await Q.idle();
  const passed = atlas.mode + atlas.zoneIn !== m0;
  out.push([Math.round(k * 45), 'start', st.world.map(Math.round).join(','), st.ground ? 'g' : 'air', 'closest', Math.round(near), 'at', at && at.map(Math.round).join(','), passed ? 'PASSED ' + (atlas.zoneIn || 'world') : '', 'end y', Math.round(W.p.y)].join(' '));
  if (passed) break;
}
return out.join('\n');
