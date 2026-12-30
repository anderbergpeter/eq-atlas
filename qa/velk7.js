const W = atlas.walk; const out = [];
for (const zz of [6752, 6760, 6766, 6774, 6782]) { await Q.stand('greatdivide', [-2990, -47, zz]); let line = 'z ' + zz + ':'; let jumped = '';
  for (const [x, z] of [[-3100, zz], [-3200, zz], [-3290, zz], [-3320, 6800]]) { const t = Q.world('greatdivide', [x, 0, z]); for (let n = 0; n < 150; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; if (Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 4) break; const b = W.p.y; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); if (Math.abs(W.p.y - b) > 12 && atlas.mode === 'world') jumped = ' JUMP ' + Math.round(W.p.y - b); } await Q.idle(); line += ' ' + (atlas.zoneIn || Q.pos().local.map(Math.round).join(',')); if (atlas.mode !== 'world') break; }
  out.push(line + jumped); }
return out.join('\n');
