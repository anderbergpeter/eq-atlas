// inside Kedge: get at least 40 from the way in (in any direction that is open), then back to it
const W = atlas.walk; const out = []; const e = atlas.exits.find((x) => x.a === 'kedge' && x.b === 'cauldron');
if (atlas.zoneIn !== 'kedge') return 'not in kedge';
const to = async (t, until) => { for (let n = 0; n < 300; n++) { if (atlas.zoneIn !== 'kedge' || W.hold || atlas.busy) break; const dx = t[0] - W.p.x, dy = t[1] - W.p.y, dz = t[2] - W.p.z, h = Math.hypot(dx, dz); if (until && until()) break; W.yaw = Math.atan2(-dx, -dz); const keys = []; if (h > 3) keys.push('KeyW'); if (dy < -4) keys.push('KeyQ'); else if (dy > 4) keys.push('Space'); W.pitch = 0; await Q.frames(1, keys); } await Q.idle(); };
const far = () => Math.hypot(W.p.x - e.x, W.p.z - e.z);
for (let k = 0; k < 8 && far() < 40; k++) await to([e.x + Math.cos(k * Math.PI / 4) * 80, e.y + 25, e.z + Math.sin(k * Math.PI / 4) * 80], () => far() > 45);
out.push('got ' + Math.round(far()) + ' from the way in, at ' + Q.pos().local.map(Math.round));
await to([e.x, e.y - 3, e.z], null); out.push('back: ' + atlas.mode + ' ' + (atlas.zoneIn || '') + ' ' + JSON.stringify(Q.pos()) + ' from ' + (W.from ? 'still set' : 'clear'));
if (atlas.mode === 'world') { await Q.draw(800); const p0 = W.p.clone(); for (let n = 0; n < 90; n++) await Q.frames(1, ['KeyW', 'Space']); out.push('swimming on: ' + Math.round(W.p.distanceTo(p0)) + ' units to ' + Q.pos().local.map(Math.round) + ' swim ' + !!W.swim); }
return out.join('\n');
