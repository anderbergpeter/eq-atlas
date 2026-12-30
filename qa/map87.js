// floors and water round a spot: the highest floor under `top`, and whether there is water at `wy`
window.__map = async (zone, cx, cz, top, wy, half = 60, step = 8) => { const A = atlas, W = A.walk, Z = A.W.zones[zone]; await Q.stand(zone, [cx, wy, cz], { wait: 2500 }); const rows = [];
  for (let z = cz - half; z <= cz + half; z += step) { let r = String(Math.round(z)).padStart(6) + ' '; for (let x = cx - half; x <= cx + half; x += step) { const X = Z.off[0] + x, Zz = Z.off[1] + z; W.gather(X, Zz, 12); const f = W.floor(X, Zz, Z.y + top); const p = W.p.clone(); p.set(X, Z.y + wy, Zz); const w = W.water(p) > p.y + 1; r += (f < -1e8 ? '--' : String(Math.round(f - Z.y)).padStart(3)).padStart(5) + (w ? '~' : ' '); } rows.push(r); }
  return rows.join('|'); };
