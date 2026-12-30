// walk the ledge to Velketor's door on several lines, no jumping: down into the labyrinth, or where one ends up
const W = atlas.walk; const out = [];
for (const zz of [6756, 6762, 6768, 6774, 6778]) { await Q.stand('greatdivide', [-2990, -47, zz]); let jumped = '', low = 1e9, high = -1e9;
  for (const [x, z] of [[-3200, zz], [-3290, zz], [-3330, 6774], [-3350, 6790]]) { const t = Q.world('greatdivide', [x, 0, z]); for (let n = 0; n < 200; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; if (Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 3) break; const b = W.p.y; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); if (atlas.mode === 'world') { const y = Q.pos().local[1]; low = Math.min(low, y); high = Math.max(high, y); if (Math.abs(W.p.y - b) > 12) jumped = ' JUMP ' + Math.round(W.p.y - b); } } await Q.idle(); if (atlas.mode !== 'world') break; }
  out.push('z ' + zz + ': ' + (atlas.zoneIn || Q.pos().local.map(Math.round).join(',')) + ' y ' + Math.round(low) + '..' + Math.round(high) + jumped); }
return out.join('\n');
