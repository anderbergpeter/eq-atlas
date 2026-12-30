// narrow slots in the floor where two zones meet in the open: sample each join finely, then walk every suspect. @first @count
const [first, count] = ARG.map(Number), a = atlas, W = atlas.walk, Z = a.W.zones, NONE = -1e8;
const pairs = a.exits.filter((e) => Z[e.a]?.kind === 'surface' && Z[e.b]?.kind === 'surface' && e.a < e.b).slice(first, first + count);
const out = [], t0 = performance.now();
for (const e of pairs) {
  if (performance.now() - t0 > 240000) { out.push({ stoppedBefore: e.a + '-' + e.b }); break; }
  await Q.stand(e.a, [e.x, e.y, e.z], { world: true, wait: 1800 });
  let x0 = e.x - 30, x1 = e.x + 30, z0 = e.z - 30, z1 = e.z + 30;
  for (const g of e.gates || []) if (g.box) { x0 = Math.min(x0, g.box[0] - 8); x1 = Math.max(x1, g.box[3] + 8); z0 = Math.min(z0, g.box[2] - 8); z1 = Math.max(z1, g.box[5] + 8); }
  x0 = Math.max(x0, e.x - 55); x1 = Math.min(x1, e.x + 55); z0 = Math.max(z0, e.z - 55); z1 = Math.min(z1, e.z + 55);
  await Q.gather(e.x, e.z, 90);
  const S = .4, sup = (x, z, h) => Math.max(W.floor(x, z, h + 3), W.land(x, z, h));
  const found = [];
  for (const axis of [0, 1]) for (let v = axis ? x0 : z0; v <= (axis ? x1 : z1); v += 3) {
    let h = null, gap = 0, from = 0;
    for (let u = axis ? z0 : x0; u <= (axis ? z1 : x1); u += S) {
      const x = axis ? v : u, z = axis ? u : v, s = sup(x, z, h ?? e.y + 2);
      if (h === null) { if (s > NONE && Math.abs(s - e.y) < 14) h = s; continue; }
      if (s > h - 3 && s < h + 3) { if (gap && gap * S <= 16) found.push({ axis, v, from, to: u, h }); h = s; gap = 0; }
      else if (s <= h - 3) { if (!gap) from = u - S; gap++; if (gap * S > 16) { h = null; gap = 0; } }
      else { h = s; gap = 0; }
    }
  }
  // neighbouring lines see the same slot: try each place once
  const tried = [], falls = [];
  for (const f of found) {
    const m = (f.from + f.to) / 2, x = f.axis ? f.v : m, z = f.axis ? m : f.v;
    if (tried.some((p) => Math.hypot(p[0] - x, p[1] - z) < 7)) continue; tried.push([x, z]); if (tried.length > 25) break;
    for (const dir of [1, -1]) {
      const su = dir > 0 ? f.from - 4 : f.to + 4, gu = dir > 0 ? f.to + 5 : f.from - 5;
      const sx = f.axis ? f.v : su, sz = f.axis ? su : f.v, gx = f.axis ? f.v : gu, gz = f.axis ? gu : f.v;
      await Q.gather(sx, sz, 12); const y = sup(sx, sz, f.h); if (!(Math.abs(y - f.h) < 2.5)) continue;
      W.p.set(sx, y + .3, sz); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; await Q.frames(8);
      let low = W.p.y; for (let i = 0; i < 45; i++) { W.yaw = Math.atan2(-(gx - W.p.x), -(gz - W.p.z)); await Q.frames(1, ['KeyW']); low = Math.min(low, W.p.y); if (Math.hypot(gx - W.p.x, gz - W.p.z) < 1.5) break; }
      if (low < f.h - 7) { falls.push({ at: Q.local(e.a, [x, f.h, z]).map(Math.round), wide: Math.round((f.to - f.from) * 10) / 10, drop: Math.round(f.h - low) }); break; }
    }
  }
  out.push({ join: e.a + '-' + e.b, suspects: tried.length, falls: falls.slice(0, 5), n: falls.length });
}
return { done: out.filter((o) => o.join).length, stopped: out.find((o) => o.stoppedBefore)?.stoppedBefore, falls: out.filter((o) => o.n) };
