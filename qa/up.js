const W = atlas.walk; const out = []; await Q.stand('skyshrine', [318, 45, -582]);
for (let n = 0; n < 60; n++) { W.yaw = 0; await Q.frames(1, ['KeyW']); }
const t0 = [Q.world('skyshrine',[303,0,-640]), Q.world('skyshrine',[352,0,-640]), Q.world('skyshrine',[303,0,-525]), Q.world('skyshrine',[352,0,-525]), Q.world('skyshrine',[303,0,-590]), Q.world('skyshrine',[352,0,-590]), Q.world('skyshrine',[327,0,-522])];
for (const t of t0) { for (let n = 0; n < 250; n++) { if (!W.swim) break; const d = Math.hypot(t[0]-W.p.x, t[2]-W.p.z); if (d < 3) break; W.yaw = Math.atan2(-(t[0]-W.p.x), -(t[2]-W.p.z)); await Q.frames(1, ['KeyW','Space']); }
  for (const yaw of [0, 1.57, 3.14, 4.71]) { for (let n = 0; n < 40; n++) { if (!W.swim) break; W.yaw = yaw; W.pitch = .8; await Q.frames(1, ['KeyW','Space']); } if (!W.swim) break; }
  out.push(Q.pos().local.join(',') + (W.swim ? ' swim' : ' OUT')); if (!W.swim) break; }
return out;
