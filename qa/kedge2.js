// swim from the surface down to the way into Kedge Keep, starting on eight sides of it
const W = atlas.walk; const s = 'cauldron', o = atlas.W.zones[s]; const e = atlas.exits.find((x) => x.a === s && x.b === 'kedge');
const b = e.gates && e.gates[0] && e.gates[0].box; const t = b ? [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2] : [e.x, e.y, e.z];
const out = [];
const R = +ARG[0] || 130; for (let k = 0; k < 8; k++) {
  const a = k * Math.PI / 4, from = [e.x + Math.cos(a) * R, o.y - 12.6, e.z + Math.sin(a) * R];
  await Q.stand(s, from, { world: true }); W.p.set(...from); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(10);
  const sw = !!W.swim; for (let n = 0; n < 600 && W.p.y + 4 > t[1] + 8; n++) await Q.frames(1, ["KeyQ"]); const dived = Math.round(W.p.y - o.y); let near = 1e9, low = 1e9, at = null; const m0 = atlas.mode + atlas.zoneIn;
  for (let n = 0; n < 600; n++) { if (atlas.mode + atlas.zoneIn !== m0 || W.hold || atlas.busy) break; const dx = t[0] - W.p.x, dy = t[1] - (W.p.y + 4), dz = t[2] - W.p.z, h = Math.hypot(dx, dz), d = Math.hypot(h, dy); if (d < near) { near = d; at = Q.pos().local.map(Math.round); } W.yaw = Math.atan2(-dx, -dz); const keys = []; if (h > 3) keys.push('KeyW'); if (dy < -4) keys.push('KeyQ'); else if (dy > 4) keys.push('Space'); W.pitch = 0; await Q.frames(1, keys); low = Math.min(low, W.p.y - o.y); }
  await Q.idle(); const passed = atlas.mode + atlas.zoneIn !== m0;
  out.push(Math.round(k * 45) + ': swim ' + sw + ', nearest ' + Math.round(near) + ' at ' + at + ', lowest ' + Math.round(low) + ', dived first to ' + dived + (passed ? ', ENTERED ' + atlas.zoneIn : ''));
  if (passed) break;
}
return { door: Q.local(s, t).map(Math.round), box: b && b.map(Math.round), out };
