// straight at the door from a few spots in the ravine, logging jumps
const W = atlas.walk; const out = []; const door = Q.world('greatdivide', [-3330, -40, 6774]);
for (const [x, y, z] of [[-3120, -209, 6773], [-3131, -209, 6790], [-3131, -209, 6755], [-3050, -230, 6773]]) {
  await Q.stand('greatdivide', [x, y, z]); const s = Q.pos().local.join(','); const ev = [];
  for (let n = 0; n < 250; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; const b = W.p.y; W.yaw = Math.atan2(-(door[0] - W.p.x), -(door[2] - W.p.z)); await Q.frames(1, n % 30 > 26 ? ['KeyW', 'Space'] : ['KeyW']); if (Math.abs(W.p.y - b) > 20 && atlas.mode === 'world') ev.push('jump ' + Math.round(W.p.y - b) + ' -> ' + Q.pos().local); }
  await Q.idle(); out.push('from ' + s + ': end ' + atlas.mode + ' ' + (atlas.zoneIn || '') + ' ' + Q.pos().local + ' ' + ev.slice(0, 2).join('; ')); if (atlas.mode !== 'world') break; }
return out.join('\n');
