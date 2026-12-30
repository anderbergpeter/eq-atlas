await Q.air(-3300, 32200, 1400, 1, 0, 5000);
await atlas.walk._ready(-3300, 32200);
const W = atlas.walk, out = [];
for (const z of [31850, 31913, 32000, 32200, 32484]) { const row = []; for (let x = -4200; x <= -2600; x += 100) { await Q.gather(x, z, 3); row.push([x, Math.round(W.floor(x, z, 2000) < -1e8 ? 0 : W.floor(x, z, 2000)), Math.round(atlas.land(x, z))].join('/')); } out.push(z + ': ' + row.join(' ')); }
return out.join('\n');
