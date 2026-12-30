// from each spot on walked land, walk into the neighbouring spot that nothing holds: what happens?
(async (cx, cz) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)); const g = async (x, z) => { for (let k = 0; k < 200 && !W.gather(x, z, 1); k++) await s(5); };
  W.stop(); await Q.idle(); if (A.mode !== 'world') await A.leave(); await Q.stand('rivervale', [cx + 8, 552, cz], { world: true, wait: 1500 }); const g0 = W._gate; W._gate = () => {};
  const at = async (x, z) => { const h = A.land(x, z); await g(x, z); return { h, land: W.land(x, z, h) > -1e8, floor: W.floor(x, z, h + .6) > -1e8, up: W.floor(x, z, h + 18) }; };
  const res = { tried: 0, blocked: 0, stepped: 0, fell: [], walled: 0 };
  for (let dz = -48; dz <= 48; dz += 8) for (let dx = -48; dx <= 48; dx += 8) { const x = cx + dx, z = cz + dz, c = await at(x, z); if (c.land || c.floor || !(c.up > c.h + 2.4)) continue;
    for (const [ex, ez] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) { const n = await at(x + ex, z + ez); if (!n.land && !n.floor) continue; const y = n.land ? n.h : W.floor(x + ex, z + ez, n.h + .6); if (Math.abs(y - c.h) > 4) continue;
      W.rung = null; W.p.set(x + ex, y + .3, z + ez); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; await Q.frames(12); if (!W.ground || Math.abs(W.p.y - y) > 3) continue;
      res.tried++; const s0 = W.p.clone(); W.yaw = Math.atan2(ex, ez); let low = s0.y; for (let f = 0; f < 70; f++) { await Q.frames(1, ['KeyW', ...(f % 30 < 4 ? ['Space'] : [])]); low = Math.min(low, W.p.y); if (s0.y - W.p.y > 40) break; }
      const moved = Math.hypot(W.p.x - s0.x, W.p.z - s0.z);
      if (s0.y - low > 25) res.fell.push({ from: [s0.x, s0.y, s0.z].map(Math.round), into: [x, c.h, z].map(Math.round), street: Math.round(c.up) }); else if (moved < 6) res.blocked++; else res.stepped++; } }
  W._gate = g0; res.n = res.fell.length; res.fell = res.fell.slice(0, 5); return res; })
