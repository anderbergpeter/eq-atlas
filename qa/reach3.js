// harder: many approaches and jump moments, and any end from which there is no way out counts
const W = atlas.walk; const out = [];
const spots = [['crystal', [-11583, 193.3, 31519.9]], ['nurga', [51488.3, 831.1, -16620.9]], ['qeynos', [-70309.3, 35.8, -22284.1]]];
for (const [z, p] of spots) {
  await Q.stand(z, p, { world: true, wait: 2500 }); const gate0 = W._gate; W._gate = () => {}; let tries = 0, found = null; const t0 = performance.now();
  const escape = async (q) => { let far = 0; for (let j = 0; j < 16 && far < 30; j++) for (const e of [20, 45, 0]) { if (far >= 30) break; W.p.copy(q); W.v.set(0, 0, 0); W.safe = q.clone(); W.yaw = j * Math.PI / 8; for (let n = 0; n < 90 && far < 30; n++) { await Q.frames(1, ['KeyW', ...(e && n % e < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - q.x, W.p.z - q.z)); } } return far; };
  for (const R of [14, 24, 34]) for (let k = 0; k < 24 && !found; k++) {
    if (performance.now() - t0 > 150000) break;
    const th = k * Math.PI / 12, x = p[0] + Math.cos(th) * R, z2 = p[2] + Math.sin(th) * R; await Q.gather(x, z2, 24);
    const fl = Math.max(W.floor(x, z2, p[1] + 30), W.land(x, z2, p[1] + 30)); if (!(fl > p[1] - 20 && fl < p[1] + 36)) continue;
    for (const at of [-1, 2, 8, 14, 22]) {
      W.rung = null; W.p.set(x, fl + .3, z2); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; await Q.frames(12); if (!W.ground) continue;
      const s0 = W.p.clone(); tries++; W.yaw = Math.atan2(-(p[0] - x), -(p[2] - z2));
      for (let n = 0; n < 90; n++) await Q.frames(1, ['KeyW', ...(n >= at && n < at + 4 && at >= 0 ? ['Space'] : [])]);
      await Q.frames(30); const q = W.p.clone();
      if (Math.hypot(q.x - p[0], q.z - p[2]) > 12 || Math.hypot(q.x - s0.x, q.z - s0.z) < 6) continue;
      const far = await escape(q); if (far < 14) { found = { from: Q.local(z, [s0.x, s0.y, s0.z]).map(Math.round), heading: Math.round((W.yaw * 180 / Math.PI + 360) % 360), jumpAt: at, stuckAt: Q.local(z, [q.x, q.y, q.z]).map(Math.round), far: Math.round(far) }; break; }
    }
  }
  W._gate = gate0; out.push(`${z}: tries ${tries} ${found ? 'STUCK ' + JSON.stringify(found) : 'no way in found'}`);
}
return out.join('\n');
