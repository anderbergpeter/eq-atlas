// where the Cauldron has water, round the way down to Kedge: surface and floor on a grid
const W = atlas.walk; const s = 'cauldron'; const o = atlas.W.zones[s];
await Q.air(1013 + o.off[0], 1179 + o.off[1], 900, 1.45, 0, 5000);
const v = W.p.clone(); const rows = [];
for (let z = 579; z <= 1779; z += 100) { let row = 'z ' + z + ':'; for (let x = 413; x <= 1613; x += 100) { const X = x + o.off[0], Z = z + o.off[1]; await Q.gather(X, Z, 10); let L = -1e9; for (let y = -400; y <= 200; y += 20) { v.set(X, o.y + y, Z); const l = W.water(v); if (l > L) L = l; } const f = Math.max(atlas.land(X, Z), -1e8); row += ' ' + (L > -1e8 ? 'W' + Math.round(L - o.y) : '-') + '/' + Math.round(f - o.y); } rows.push(row); }
const lakes = atlas.lakes.children.map((m) => { const A = m.geometry.getAttribute('aP').array; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y = -1e9; for (let i = 0; i < A.length; i += 4) { x0 = Math.min(x0, A[i]); x1 = Math.max(x1, A[i]); z0 = Math.min(z0, A[i + 2]); z1 = Math.max(z1, A[i + 2]); y = Math.max(y, A[i + 1]); } return [x0 - o.off[0], x1 - o.off[0], z0 - o.off[1], z1 - o.off[1], y - o.y].map(Math.round); }).filter((l) => l[0] < 2273 && l[1] > -673 && l[2] < 2074 && l[3] > -2871);
return rows.join('\n') + '\nlakes (x0,x1,z0,z1,y): ' + JSON.stringify(lakes);
