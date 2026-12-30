// every floor under and over a spot: @zone @x,z
const [z, s] = ARG, [x, zz] = s.split(',').map(Number); const W = atlas.walk; await Q.stand(z, [x, 60, zz], { wait: 3000 }); const w = Q.world(z, [x, 0, zz]); await Q.gather(w[0], w[2], 40);
const rows = [];
for (const [dx, dz] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]]) { const f = []; for (let y = 90; y > -60; y -= 2) { const h = Math.round((W.floor(w[0] + dx, w[2] + dz, w[1] + y) - w[1]) * 10) / 10; if (h > -1e8 && !f.includes(h)) f.push(h); } rows.push({ d: [dx, dz], floors: f, land: Math.round((W.land(w[0] + dx, w[2] + dz, w[1] + 90) - w[1]) * 10) / 10 }); }
return rows;
