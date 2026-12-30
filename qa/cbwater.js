// every spot of Crushbone with water on a grid: surface, floor under it, and the banks
const W = atlas.walk, s = 'crushbone', v = W.p.clone(); const S = 8; const w0 = atlas.W.zones[s];
await Q.air(19000, -26160, 900, 1.45, 0, 3000); await Q.stand(s, [-300, 0, 300]);
const pts = [];
for (let z = -440; z <= 640; z += S) for (let x = -872; x <= 312; x += S) {
  const X = x + w0.off[0], Z = z + w0.off[1]; await Q.gather(X, Z, 10);
  for (const y0 of [-2, -10, -20]) { v.set(X, w0.y + y0, Z); const L = W.water(v); if (L > -1e8) { const f = Math.max(W.floor(X, Z, L + .5), W.land(X, Z, L)); if (L - f > .5) pts.push([x, z, Math.round((L - w0.y) * 10) / 10, f < -1e8 ? null : Math.round((f - w0.y) * 10) / 10]); break; } }
}
window.__cb = pts;
const lv = {}; for (const p of pts) { const k = p[2]; const d = p[3] == null ? 'none' : p[2] - p[3]; lv[k] = lv[k] || { n: 0, dmin: 1e9, dmax: 0, x: [1e9, -1e9], z: [1e9, -1e9], nofloor: 0 }; const o = lv[k]; o.n++; if (d === 'none') o.nofloor++; else { o.dmin = Math.min(o.dmin, d); o.dmax = Math.max(o.dmax, d); } o.x = [Math.min(o.x[0], p[0]), Math.max(o.x[1], p[0])]; o.z = [Math.min(o.z[0], p[1]), Math.max(o.z[1], p[1])]; }
return JSON.stringify({ n: pts.length, lv });
