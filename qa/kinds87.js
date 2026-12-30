// for each thing the client marks passable: are its upright faces passable (10) or solid (0) in the atlas?
window.__kinds = async (list, budget = 90000) => { const A = atlas, W = A.walk, out = []; let at = null; const t0 = performance.now();
  for (const it of list) { if (performance.now() - t0 > budget) break; const Z = A.W.zones[it.z]; const [cx, cy, cz] = it.c, rad = Math.max(it.wide, it.depth) / 2 + 2; if (!at || at[0] !== it.z || Math.hypot(at[1] - cx, at[2] - cz) > 80) { await Q.stand(it.z, [cx, cy, cz], { wait: 1200 }); at = [it.z, cx, cz]; }
    W.gather(Z.off[0] + cx, Z.off[1] + cz, rad); let solid = 0, pass = 0;
    for (let i = 0; i < W.n; i++) { const t = W.T, j = i * 12; if (Math.abs(t[j + 10]) > .5) continue; const x = (t[j] + t[j + 3] + t[j + 6]) / 3 - Z.off[0] - cx, z = (t[j + 2] + t[j + 5] + t[j + 8]) / 3 - Z.off[1] - cz, y = (t[j + 1] + t[j + 4] + t[j + 7]) / 3 - Z.y; if (y < it.y[0] - 6 || y > it.y[1] + 6) continue; const along = x * it.d[0] + z * it.d[1], across = -x * it.d[1] + z * it.d[0]; if (Math.abs(along) > it.depth / 2 + .6 || Math.abs(across) > it.wide / 2) continue; if (W.K[i] === 10) pass++; else if (W.K[i] === 0) solid++; }
    out.push([it.z, it.n, Math.round(cx), Math.round(cz), pass, solid]); }
  return out; };
