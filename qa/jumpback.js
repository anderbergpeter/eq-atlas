const W = atlas.walk; const out = [];
for (const [x, z, walkRun] of [[260, -582, 'run'], [400, -582, 'run'], [318, -700, 'run'], [318, -480, 'run'], [260, -582, 'walk'], [318, -700, 'walk']]) { let res = '';
  for (let at = 0; at < 30; at += 2) { await Q.stand('skyshrine', [x, 40, z]); const t = Q.world('skyshrine', [327, 45, -562]);
    for (let n = 0; n < 70; n++) { if (atlas.zoneIn !== 'skyshrine' || W.hold) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); const k = walkRun === 'run' ? ['KeyW', 'ShiftLeft'] : ['KeyW']; if (n === at || (W.ground && W.p.y > 141.1 + 3 && n > at)) k.push('Space'); await Q.frames(1, k); if (atlas.mode === 'world') break; if (W.swim) break; if (W.ground && Math.abs(W.p.y - 186.1) < 1) break; }
    await Q.idle(); const p = Q.pos(); const ok = p.mode === 'world' || (p.local[1] > 44 && p.ground); if (ok) { res = 'OK jump at ' + at + ' -> ' + p.mode + ' ' + p.local; break; } res = 'last ' + p.local + (W.swim ? ' swim' : '') ; }
  out.push([x, z, walkRun, res].join(' ')); if (res.startsWith('OK')) break; }
return out.join('\n');
