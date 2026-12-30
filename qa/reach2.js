// can one get into a suspected trap on foot? walk and jump toward it from open places round about
const W = atlas.walk; const out = [];
const spots = [['crystal', [-11583, 193.3, 31519.9]], ['nurga', [51488.3, 831.1, -16620.9]], ['soldunga', [-19176.4, 60.1, -31631]], ['qeynos', [-70309.3, 35.8, -22284.1]]];
for (const [z, p] of spots) {
  await Q.stand(z, p, { world: true, wait: 2500 }); const gate0 = W._gate; W._gate = () => {}; let hits = 0, open = 0, how = null;
  for (let k = 0; k < 24 && hits < 2; k++) for (const R of [20, 45, 80]) {
    const th = k * Math.PI / 12, x = p[0] + Math.cos(th) * R, z2 = p[2] + Math.sin(th) * R; await Q.gather(x, z2, 24);
    const fl = Math.max(W.floor(x, z2, p[1] + 24), W.land(x, z2, p[1] + 24)); if (!(fl > p[1] - 20 && fl < p[1] + 30)) continue;
    for (const every of [0, 22]) {
      W.rung = null; W.p.set(x, fl + .3, z2); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; await Q.frames(12); if (!W.ground) continue;
      const s0 = W.p.clone(); let mv = 0; open++;
      for (let n = 0; n < 160; n++) { const dx = p[0] - W.p.x, dz = p[2] - W.p.z; if (Math.hypot(dx, dz) < 3) break; W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ['KeyW', ...(every && n % every < 5 ? ['Space'] : [])]); mv = Math.max(mv, Math.hypot(W.p.x - s0.x, W.p.z - s0.z)); }
      await Q.frames(20);
      if (Math.hypot(p[0] - W.p.x, p[2] - W.p.z) < 6 && Math.abs(p[1] - W.p.y) < 5 && mv > 12) { hits++; const q = W.p.clone(); let far = 0; for (let j = 0; j < 16 && far < 40; j++) for (const ev2 of [20, 45, 0]) { if (far >= 40) break; W.p.copy(q); W.v.set(0, 0, 0); W.safe = q.clone(); W.yaw = j * Math.PI / 8; for (let n = 0; n < 90 && far < 40; n++) { await Q.frames(1, ['KeyW', ...(ev2 && n % ev2 < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - q.x, W.p.z - q.z)); } } if (!how || far < how.far) how = { from: Q.local(z, [s0.x, s0.y, s0.z]).map(Math.round), at: Q.local(z, [q.x, q.y, q.z]).map(Math.round), jump: !!every, far: Math.round(far) }; }
    }
  }
  W._gate = gate0; out.push(`${z}: tries ${open}, got in ${hits} ${how ? JSON.stringify(how) : ''}`);
}
return out.join('\n');
