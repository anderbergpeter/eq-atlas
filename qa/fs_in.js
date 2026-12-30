const W = atlas.walk, E = atlas.exits.find((e) => e.a === 'iceclad' && e.b === 'frozenshadow'); const res = [];
// out of the ring of spikes to the open snow, then back to the door
await Q.stand('iceclad', [-2830.9, 113, -1713.4]);
res.push(['out', Q.tell(await Q.go(Q.world('iceclad', [-2500, 93, -1500]), { D: 5, tol: 12, ytol: 60 })), Q.pos().local]);
const g = await Q.go([E.x, E.y - 3, E.z], { D: 3, tol: 3, ytol: 25 }); res.push(['back to door', Q.tell(g), Q.pos()]);
let min = 1e9, at; const P = [W.p.clone()];
for (const dz of [-14, -7, 0, 7, 14]) for (const dx of [-14, -7, 0, 7, 14]) { if (atlas.mode !== 'world') break; const t = [E.x + dx, E.z + dz];
  for (let n = 0; n < 40; n++) { if (W.hold || atlas.busy) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[1] - W.p.z)); await Q.frames(1, ['KeyW']); if (W.p.y > 135) { const d = Math.hypot(W.p.x - E.x, W.p.z - E.z); if (d < min) { min = d; at = [W.p.x, W.p.y, W.p.z]; } } else break; } }
res.push({ minDistToSign: min, at, dy: at && Math.abs(E.y - at[1] - 3), mode: atlas.mode, zone: atlas.zoneIn, pos: Q.pos() });
return res;
