const W = atlas.walk; const out = [];
for (const [zz, every] of [[6774, 30], [6774, 12]]) { await Q.stand('greatdivide', [-2990, -47, zz]); let jumped = '';
  for (const [x, z] of [[-3290, zz], [-3345, 6798]]) { const t = Q.world('greatdivide', [x, 0, z]); for (let n = 0; n < 250; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; if (Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 4) break; const b = W.p.y; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, n % every > every - 4 ? ['KeyW', 'Space'] : ['KeyW']); if (Math.abs(W.p.y - b) > 20 && atlas.mode === 'world') jumped = ' JUMP ' + Math.round(W.p.y - b); } await Q.idle(); if (atlas.mode !== 'world') break; }
  out.push('z ' + zz + ' jump every ' + every + ': ' + (atlas.zoneIn || Q.pos().local.map(Math.round).join(',')) + jumped); }
return out.join('\n');
