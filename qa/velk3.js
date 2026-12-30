const W = atlas.walk; const out = [];
for (const [sx, sz] of [[-3200, 6774], [-3290, 6774], [-3286, 6810]]) { await Q.stand('greatdivide', [sx, -40, sz]); const L = ['from ' + Q.pos().local.join(',')];
  const t = Q.world('greatdivide', [-3340, 0, sz === 6810 ? 6810 : 6800]);
  for (let n = 0; n < 160; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; const b = W.p.y; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); if (Math.abs(W.p.y - b) > 12 && atlas.mode === 'world') L.push('jump ' + Math.round(W.p.y - b) + ' at ' + Q.pos().local); if (n % 15 === 14 && L.length < 14) L.push(Q.pos().local.map(Math.round).join(',') + (W.ground ? '' : ' air')); if (Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 3) break; }
  await Q.idle(); L.push('end ' + atlas.mode + ' ' + (atlas.zoneIn || '') + ' ' + Q.pos().local); out.push(L.join(' | ')); }
return out.join('\n');
