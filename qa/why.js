const W = atlas.walk, a = atlas; const [A, B] = ARG; const e = a.exits.find((x) => x.a === A && x.b === B);
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const n = { x: W.p.x, y: W.p.y, z: W.p.z }, D = 8; const why = {};
for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
  const x = n.x + di * D, z = n.z + dj * D; while (!W.gather(x, z, D + 3)); let f = Math.max(W.floor(x, z, n.y + 5.6 + 4), W.land(x, z, n.y)); const L = W.water(W.p.clone().set(x, Math.max(f, n.y - 3), z));
  const r = [Math.round((f - n.y) * 10) / 10, L > -1e8 ? 'water ' + Math.round(L - f) : '', W.cross(n.x, n.z, x, z, Math.max(n.y, f) + 3.95) ? 'cross4' : '', W.cross(n.x, n.z, x, z, Math.max(n.y, f) + 5.1) ? 'cross5' : '', W.over(x, z, f + .4)[0] < f + 6 ? 'low ' + Math.round(W.over(x, z, f + .4)[0] - f) : '', W.empty(x, z, f + 2.8) ? 'empty' : ''];
  why[di + ',' + dj] = r.filter(Boolean).join(' ');
}
return A + '>' + B + ' ' + JSON.stringify(why);
