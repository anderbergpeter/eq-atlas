// run and jump at every ledge near a road (rises of 3.5 to 11 units), and see whether one ends up shut in under it: @name @from @to
const W = atlas.walk; const R = window.__roads?.[ARG[0]]; if (!R) return 'no road'; const found = [], done = new Set(); let ledges = 0;
const fl = (x, z, top) => Math.max(W.floor(x, z, top), W.land(x, z, top));
const put = async (x, y, z, yaw) => { W.rung = null; W.p.set(x, y + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = yaw; await Q.frames(10); };
const escape = async () => { const p0 = W.p.clone(); let far = 0; for (let k = 0; k < 8 && far < 14; k++) { W.p.copy(p0); W.v.set(0, 0, 0); W.yaw = k * Math.PI / 4; for (let n = 0; n < 45; n++) await Q.frames(1, ['KeyW', ...(n % 22 < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); } W.p.copy(p0); return Math.round(far); };
for (let i = +ARG[1]; i < Math.min(+ARG[2], R.samples.length); i++) {
  const s = R.samples[i]; await Q.gather(s[0], s[2], 40);
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, ux = Math.cos(a), uz = Math.sin(a); let y = s[1];
    for (let d = 1; d <= 28; d++) {
      const x = s[0] + ux * d, z = s[2] + uz * d, g = fl(x, z, y + 12); if (g < -1e8) break;
      const rise = g - y;
      if (rise > 3.5 && rise < 11) {
        const key = Math.round(x / 7) + ',' + Math.round(z / 7) + ',' + Math.round(g / 5); if (done.has(key)) break; done.add(key); ledges++;
        for (const [back, turn] of [[3, 0], [6, 0], [10, 0], [6, .5], [6, -.5]]) {
          const bx = x - ux * back, bz = z - uz * back, b = fl(bx, bz, y + 3); if (!(Math.abs(b - y) < 4)) continue;
          await put(bx, b, bz, Math.atan2(-ux, -uz) + turn); if (!W.ground) continue; const start = W.p.clone();
          for (let t = 0; t < 42; t++) await Q.frames(1, ['KeyW', ...(t % 22 < 5 ? ['Space'] : [])]);
          for (let t = 0; t < 30; t++) await Q.frames(1);
          const head = W.over(W.p.x, W.p.z, W.p.y + .5)[0] - W.p.y, above = W.floor(W.p.x, W.p.z, W.p.y + 10) - W.p.y, low = start.y - W.p.y;
          if (!(head < 5.5 || above > 1.5 || low > 9 || !W.ground && !W.swim)) continue;
          const end = W.p.clone(), far = await escape();
          if (far < 14) { found.push({ i, end: [end.x, end.y, end.z].map((v) => Math.round(v * 10) / 10), start: [start.x, start.y, start.z].map(Math.round), yaw: Math.round((Math.atan2(-ux, -uz) + turn) * 180 / Math.PI), rise: Math.round(rise * 10) / 10, head: Math.round(head * 10) / 10, far }); break; }
        }
        break;
      }
      if (rise < -12) break; y = g;
    }
  }
}
return JSON.stringify({ ledges, found: found.length, out: found.slice(0, 30) });
