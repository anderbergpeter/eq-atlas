// round Velketor's door in the Great Divide: walk and jump every way from spots on the door's sides
window.__door = async (spots) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)), G = A.W.zones.greatdivide; const L = () => Q.local('greatdivide', [W.p.x, W.p.y, W.p.z]).map(Math.round);
  const out = []; const g0 = W._gate; W._gate = () => {};
  for (const [x, z] of spots) { await Q.stand('greatdivide', [x, -36, z], { wait: 2000 }); for (let i = 0; i < 60 && !W.gather(G.off[0] + x, G.off[1] + z, 80); i++) await s(100); const h = W.p.clone(); const at = L(); let low = 999, thrown = null, held = 0;
    for (let k = 0; k < 8; k++) { W.p.copy(h); W.v.set(0, 0, 0); W.swim = false; W.ground = false; W.from = null; W.hold = null; W.safe = h.clone(); W.yaw = k * Math.PI / 4; await Q.frames(4); let prev = L()[1];
      for (let i = 0; i < 90; i++) { await Q.frames(1, i % 22 < 5 ? ['KeyW', 'Space'] : ['KeyW']); const y = L()[1]; low = Math.min(low, y); if (y - prev > 30 && !thrown) thrown = [...L(), prev]; prev = y } if (Math.hypot(W.p.x - h.x, W.p.z - h.z) < 8) held++; }
    out.push([at.join(' '), 'low ' + low, thrown ? 'thrown ' + thrown.join(' ') : 'no throw', 'ways not leading off: ' + held]); }
  W._gate = g0; return out; };
