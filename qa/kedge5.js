// dive from the surface north of the tower, swim in through the tunnel to the door; then back out
const W = atlas.walk; const s = 'cauldron', o = atlas.W.zones[s]; const out = [];
const P = (x, y, z) => [x + o.off[0], y + o.y, z + o.off[1]];
const swim = async (way) => { const m0 = atlas.mode + atlas.zoneIn; const log = [];
  for (const q of way) { const t = P(...q); for (let n = 0; n < 500; n++) { if (atlas.mode + atlas.zoneIn !== m0 || W.hold || atlas.busy) break; const dx = t[0] - W.p.x, dy = t[1] - W.p.y, dz = t[2] - W.p.z, h = Math.hypot(dx, dz); if (h < 5 && Math.abs(dy) < 8) break; W.yaw = Math.atan2(-dx, -dz); const keys = []; if (h > 3) keys.push('KeyW'); if (dy < -4) keys.push('KeyQ'); else if (dy > 4) keys.push('Space'); W.pitch = 0; await Q.frames(1, keys); }
    log.push(q.join(',') + ' -> ' + (atlas.zoneIn || Q.pos().local.map(Math.round).join(',')) + (W.swim ? ' swim' : '')); if (atlas.mode + atlas.zoneIn !== m0) break; }
  return log; };
const from = P(1040, -12.6, 1000); await Q.stand(s, from, { world: true }); W.p.set(...from); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(10);
out.push('start ' + Q.pos().local.map(Math.round).join(',') + ' swim ' + !!W.swim);
out.push(...await swim([[1045, -200, 1020], [1045, -325, 1050], [1042, -325, 1100], [1040, -325, 1140], [1040, -325, 1170], [1013, -332, 1179]]));
await Q.idle(); out.push('now ' + atlas.mode + ' ' + (atlas.zoneIn || '') + ' ' + JSON.stringify(Q.pos().local));
return out.join('\n');
