// named below the land: is there a built floor under the feet?
window.__un = async (budget = 90000, from = 0) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms));
  if (!window.__unList) { const at = await (await fetch('./data/named.json')).json(); window.__unList = []; for (const e of A.mobs.list) { const p = at[e.id], Z = A.W.zones[e.zone]; if (!p || !Z || !(Z.kind === 'surface' || Z.kind === 'ocean')) continue; const x = p[0] + Z.off[0], y = p[1] + Z.y, z = p[2] + Z.off[1], l = A.land(x, z); if (l > -1e8 && l > y + 3) window.__unList.push({ name: e.name, z: e.zone, p: [p[0], p[1], p[2]], deep: Math.round(l - y) }); } }
  const L = window.__unList, out = []; const t0 = performance.now(); let i = from, at = null;
  for (; i < L.length && performance.now() - t0 < budget; i++) { const e = L[i], Z = A.W.zones[e.z], x = Z.off[0] + e.p[0], y = Z.y + e.p[1], z = Z.off[1] + e.p[2];
    if (!at || at.z !== e.z || Math.hypot(at.x - x, at.zz - z) > 60) { await Q.stand(e.z, [e.p[0], e.p[1], e.p[2]], { wait: 1500 }); at = { z: e.z, x, zz: z }; }
    for (let k = 0; k < 20 && !W.gather(x, z, 60); k++) await s(100);
    const f = W.floor(x, z, y + 5), room = f > -1e8 && Math.abs(f - y) < 5; if (!room) out.push(`${e.name} (${e.z}, loc ${Math.round(-e.p[2])}, ${Math.round(-e.p[0])}, ${e.deep} under)`); }
  return { total: L.length, next: i, out }; };
