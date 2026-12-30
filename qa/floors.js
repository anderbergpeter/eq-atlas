// all floors above and below a spot in the shown zone: @zone @x @z
const [s, x, z] = ARG; const W = atlas.walk; const w = Q.world(s, [+x, 0, +z]); await Q.gather(w[0], w[2], 30); const out = [];
for (const [dx, dz] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6], [15, 15], [-15, -15]]) { let top = 1e5; const l = []; for (let i = 0; i < 12; i++) { const f = W.floor(w[0] + dx, w[2] + dz, top); if (f < -1e8) break; l.push(Math.round(f - atlas.W.zones[s].y)); top = f - 1; } out.push(dx + ',' + dz + ': ' + l.join(' ')); }
return out.join(' | ');
