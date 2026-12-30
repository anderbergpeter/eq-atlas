// stand by the drolvarg captain and report the floors round about
const a = window.atlas, W = a.walk;
const p = await Q.stand('karnor', [105, 28, -146], { wait: 6000 });
await Q.gather(W.p.x, W.p.z, 90);
const off = a.W.zones.karnor.off, y0 = a.W.zones.karnor.y;
const rows = [];
for (let dz = -40; dz <= 40; dz += 4) { let s = ''; for (let dx = -48; dx <= 48; dx += 3) { const X = 105 + dx + off[0], Z = -146 + dz + off[1]; await Q.gather(X, Z, 6); const f = W.floor(X, Z, y0 + 28 + 8); s += f <= -1e8 ? '  .' : String(Math.round(f - y0)).padStart(3); } rows.push(String(-146 + dz).padStart(5) + ' ' + s); }
return { stand: p, land: Math.round(W.land(W.p.x, W.p.z, W.p.y) - y0), floor: rows.join('\n') };
