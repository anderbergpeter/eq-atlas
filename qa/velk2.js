// along the ledge to the Velketor door and on into the line
const W = atlas.walk; await Q.stand('greatdivide', [-3050, -42, 6773]); const out = [Q.pos().local.join(',')];
for (const [x, z] of [[-3330, 6774], [-3330, 6812]]) { const t = Q.world('greatdivide', [x, 0, z]); for (let n = 0; n < 300; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; if (Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 3) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); } await Q.idle(); out.push('to ' + x + ',' + z + ': ' + atlas.mode + ' ' + (atlas.zoneIn || '') + ' ' + Q.pos().local); }
return out.join(' | ');
