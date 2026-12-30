// inside Kedge: swim away from the way in, then back to it, and see where one comes out
const W = atlas.walk; const out = []; const e = atlas.exits.find((x) => x.a === 'kedge' && x.b === 'cauldron');
if (atlas.zoneIn !== 'kedge') return 'not in kedge: run kedge5 first';
const to = async (t, stop) => { const m0 = atlas.mode + atlas.zoneIn; for (let n = 0; n < 500; n++) { if (atlas.mode + atlas.zoneIn !== m0 || W.hold || atlas.busy) break; const dx = t[0] - W.p.x, dy = t[1] - W.p.y, dz = t[2] - W.p.z, h = Math.hypot(dx, dz); if (stop && h < 5 && Math.abs(dy) < 8) break; W.yaw = Math.atan2(-dx, -dz); const keys = []; if (h > 3) keys.push('KeyW'); if (dy < -4) keys.push('KeyQ'); else if (dy > 4) keys.push('Space'); W.pitch = 0; await Q.frames(1, keys); } await Q.idle(); };
const a0 = [W.p.x, W.p.y, W.p.z];
await to([e.x - 40, e.y + 10, e.z - 40], true); out.push('away: ' + Q.pos().local.map(Math.round) + ' swim ' + !!W.swim);
await to([e.x, e.y - 3, e.z], false); out.push('back: now ' + atlas.mode + ' ' + (atlas.zoneIn || '') + ' ' + JSON.stringify(Q.pos()));
await Q.draw(800); const p0 = W.p.clone(); for (let n = 0; n < 60; n++) await Q.frames(1, ['KeyW', 'Space']); out.push('swimming on after arrival: ' + Math.round(W.p.distanceTo(p0)) + ' units, at ' + Q.pos().local.map(Math.round));
return out.join('\n');
