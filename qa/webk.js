// the webs' own triangles, found in the atlas by where they lie: passable or solid?
window.__webk = async (list, budget = 85000) => { const A = atlas, W = A.walk, out = []; let at = null; const t0 = performance.now();
  for (const it of list) { if (performance.now() - t0 > budget) break; const Z = A.W.zones[it.z]; const [cx, cy, cz] = it.c, rad = Math.max(it.wide, it.depth) / 2 + 4; if (!at || at[0] !== it.z || Math.hypot(at[1] - cx, at[2] - cz) > 80) { await Q.stand(it.z, [cx, cy, cz], { wait: 1200 }); at = [it.z, cx, cz]; }
    W.gather(Z.off[0] + cx, Z.off[1] + cz, rad); const G = []; for (let i = 0; i < W.n; i++) { const t = W.T, j = i * 12; G.push([(t[j] + t[j + 3] + t[j + 6]) / 3 - Z.off[0], (t[j + 1] + t[j + 4] + t[j + 7]) / 3 - Z.y, (t[j + 2] + t[j + 5] + t[j + 8]) / 3 - Z.off[1], W.K[i], Math.abs(t[j + 10])]); }
    let ps = 0, so = 0, fs = 0, miss = 0, dy = []; for (const c of it.tri) { const m = G.filter((g) => Math.hypot(g[0] - c[0], g[2] - c[2]) < .8 && Math.abs(g[1] - c[1]) < 6); if (!m.length) { miss++; continue; } const g = m.sort((a, b) => Math.abs(a[1] - c[1]) - Math.abs(b[1] - c[1]))[0]; dy.push(g[1] - c[1]); if (g[3] === 10) ps++; else if (g[4] > .5) fs++; else so++; }
    out.push([it.z, it.n, Math.round(cx), Math.round(cz), ps, so, fs, miss]); }
  return out; };
