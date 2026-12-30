// at each ladder: swim there and try to get up, 16 headings, forward with jumps; and what stands nearby
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk, v = W.p.clone(); const out = [];
for (const a of ARG) { const [x, z] = a.split(',').map(Number); const X = x + w0.off[0], Z = z + w0.off[1];
  await Q.stand(s, [x, -16.7, z]); await Q.gather(X, Z, 30);
  v.set(X, w0.y - 14, Z); const L = W.water(v); const bed = Math.max(W.floor(X, Z, w0.y - 13), W.land(X, Z, w0.y - 13));
  let best = -1e9, how = 'no', spot = null;
  for (let k = 0; k < 16 && how === 'no'; k++) { W.p.set(X, w0.y - 16.7, Z); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(8);
    for (let i = 0; i < 180; i++) { W.yaw = k * Math.PI / 8; W.pitch = .35; await Q.frames(1, i % 24 < 6 ? ['KeyW', 'ShiftLeft', 'Space'] : ['KeyW', 'ShiftLeft']); const y = W.p.y - w0.y; if (W.ground && !W.swim) { if (y > best) best = y; if (y > -3) { how = 'up, yaw ' + Math.round(k * 22.5) + ' frame ' + i; spot = Q.pos().local; break; } } if (Math.hypot(W.p.x - X, W.p.z - Z) > 70) break; } }
  out.push(a + ': water ' + (L > -1e8 ? Math.round((L - w0.y) * 10) / 10 : 'none') + ' bed ' + Math.round(bed - w0.y) + ' | ' + how + (spot ? ' at ' + spot : ' highest ground ' + Math.round(best)));
}
return out.join('\n');
