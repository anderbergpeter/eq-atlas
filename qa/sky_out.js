// from the platform into the pool, then out over each side in turn
const W = atlas.walk; const out = [];
for (const [x, z] of [[327, -700], [327, -460], [240, -582], [420, -582], [290, -650], [365, -515]]) {
  await Q.stand('skyshrine', [318, 45, -582]); for (let n = 0; n < 60; n++) { W.yaw = 0; await Q.frames(1, ['KeyW']); if (W.swim) break; } for (let n = 0; n < 20; n++) await Q.frames(1, ['KeyW']);
  const wet = !!W.swim, at = Q.pos().local.map(Math.round).join(',');
  const t = Q.world('skyshrine', [x, 0, z]); let res = 'still ';
  for (let n = 0; n < 300; n++) { if (atlas.mode !== 'world' && atlas.zoneIn !== 'skyshrine') break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = .5; await Q.frames(1, n % 24 < 16 ? ['KeyW', 'Space'] : ['KeyW']); if (!W.swim && W.ground && Q.pos().local[1] > 43) { res = 'out '; break; } }
  out.push('toward ' + x + ',' + z + ': in water ' + wet + ' (' + at + ') -> ' + res + Q.pos().local.map(Math.round).join(',') + (W.swim ? ' swim' : ''));
}
return out.join('\n');
