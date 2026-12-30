// second look: wait for the zone's triangles, note how many there are and the nearest floor below and above the feet
window.__un2 = async (budget = 85000, from = 0) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms));
  const L = window.__unList.filter((e) => e.deep >= 10), out = []; const t0 = performance.now(); let i = from;
  for (; i < L.length && performance.now() - t0 < budget; i++) { const e = L[i], Z = A.W.zones[e.z], x = Z.off[0] + e.p[0], y = Z.y + e.p[1], z = Z.off[1] + e.p[2];
    await Q.stand(e.z, [e.p[0], e.p[1], e.p[2]], { wait: 2500 }); let n = 0; for (let k = 0; k < 60 && !(n = W.gather(x, z, 60)); k++) await s(100); await s(600); W.gather(x, z, 60); n = W.n;
    const b = W.floor(x, z, y + 5), room = b > -1e8 && y - b < 5; if (!room) out.push([e.name, e.z, Math.round(-e.p[2]), Math.round(-e.p[0]), e.deep, n, b > -1e8 ? Math.round(y - b) : null]); }
  return { total: L.length, next: i, out }; };
