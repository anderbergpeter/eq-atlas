const W = atlas.walk; const out = {};
if (atlas.zoneIn !== 'skyshrine') await Q.stand('skyshrine', [318, 45, -582]); else await Q.stand('skyshrine', [318, 45, -582]);
out.start = Q.pos(); await Q.frames(30, ['KeyW']); W.yaw = 0;
out.water = atlas.walk.water(atlas.walk.p); out.p = Q.pos();
// walk into the water the way one arrives facing, then try to come back up
const fwd = atlas.exits.find((e) => e.a === 'cobaltscar' && e.b === 'skyshrine'); 
await Q.stand('skyshrine', [318, 45, -582]); W.yaw = 0; for (let n = 0; n < 40; n++) { W.yaw = 0; await Q.frames(1, ['KeyW']); } out.afterNorth = Q.pos();
// back: swim up and toward the portal
const t = [-34633, 32158];
for (let n = 0; n < 200; n++) { if (atlas.zoneIn !== 'skyshrine' || W.hold || atlas.busy) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[1] - W.p.z)); W.pitch = .7; await Q.frames(1, ['KeyW', 'Space']); }
await Q.idle(); out.end = Q.pos(); out.zone = atlas.mode + atlas.zoneIn;
return out;
