const W = atlas.walk; const out = [];
await Q.stand('skyshrine', [318, 45, -582]);
const loc = () => Q.pos().local.join(',') + (W.swim ? ' swim' : W.ground ? ' ground' : ' air');
for (let n = 0; n < 60; n++) { W.yaw = 0; await Q.frames(1, ['KeyW']); }
for (let n = 0; n < 200; n++) await Q.frames(1, ['KeyQ']); out.push(['bottom', loc()]);
const here = () => W.p.clone();
for (let k = 0; k < 8; k++) { const s = here(); for (let n = 0; n < 250; n++) { W.yaw = k * Math.PI / 4; W.pitch = 0; await Q.frames(1, ['KeyW']); } out.push(['yaw ' + k * 45, loc()]); for (let n = 0; n < 250; n++) { if (W.p.distanceTo(s) < 4) break; W.yaw = Math.atan2(-(s.x - W.p.x), -(s.z - W.p.z)); await Q.frames(1, ['KeyW']); } if (atlas.zoneIn !== 'skyshrine') break; }
return out;
