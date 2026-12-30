// climb the ramp toward the door, in steps, and tell where it goes wrong
const W = atlas.walk; const pts = [[-2650, 6634], [-2700, 6684], [-2740, 6734], [-2750, 6784], [-2770, 6814], [-2800, 6804], [-2850, 6774], [-2900, 6774], [-3000, 6774], [-3100, 6764], [-3150, 6774], [-3250, 6774], [-3310, 6800]];
await Q.stand('greatdivide', [-2600, -230, 6634]); const out = [Q.pos().local.join(',')];
for (const [x, z] of pts) { const t = Q.world('greatdivide', [x, 0, z]); let jump = ''; for (let n = 0; n < 120; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world') break; if (Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 6) break; const b = W.p.y; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); if (Math.abs(W.p.y - b) > 12 && atlas.mode === 'world') jump += ' JUMP ' + Math.round(W.p.y - b) + ' from y ' + Math.round(b - atlas.W.zones.greatdivide.y); }
  await Q.idle(); out.push(x + ',' + z + ' -> ' + (atlas.zoneIn || Q.pos().local.map(Math.round).join(',')) + jump); if (atlas.mode !== 'world') break; }
return out.join('\n');
