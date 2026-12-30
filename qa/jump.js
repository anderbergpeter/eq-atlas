// from the platform: run and jump off in every direction, jumping at several moments
const W = atlas.walk; const out = [];
for (const yaw of [0, 45, 90, 135, 180, 225, 270, 315]) { let best = '';
  for (const at of [0, 3, 6, 9]) { await Q.stand('skyshrine', [318, 45, -582]); let top = W.p.y;
    for (let n = 0; n < 45; n++) { if (atlas.zoneIn !== 'skyshrine' || W.hold) break; W.yaw = yaw * Math.PI / 180; await Q.frames(1, n === at ? ['KeyW', 'ShiftLeft', 'Space'] : ['KeyW', 'ShiftLeft']); top = Math.max(top, W.p.y); }
    await Q.idle(); const p = Q.pos(); const r = p.mode === 'world' ? 'portal' : p.local.join(',') + (W.swim ? ' swim' : W.ground ? ' ground' : ' air'); best += ' | j' + at + ' top ' + Math.round(top - 141.1) + ' -> ' + r; if (p.mode === 'world') { break; } }
  out.push(yaw + best); }
return out.join('\n');
