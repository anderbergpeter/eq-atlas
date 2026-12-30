// 0.1.17: put oneself in each trap and keep trying to walk, as a player would; does one come out, and where
const W = atlas.walk; const out = [];
const spots = [['kael', 'l', [-1668, -219.8, 1005]], ['kael', 'l', [508, 128.4, 136]], ['crystal', 'w', [-11583, 193.3, 31519.9]], ['nurga', 'w', [51488.3, 831.1, -16620.9]], ['soldunga', 'w', [-19176.4, 60.1, -31631]], ['qeynos', 'w', [-70309.3, 35.8, -22284.1]]];
for (const [z, k, at] of spots) {
  const p = k === 'l' ? Q.world(z, at) : at; await Q.stand(z, p, { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {};
  W.rung = null; W.p.set(p[0], p[1] + .3, p[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.trail = []; W.far = null; W.hunt = null;
  await Q.frames(20); const s = W.p.clone(); let out_at = null, far = 0;
  for (let n = 0; n < 2400; n++) { W.yaw = Math.floor(n / 90) * Math.PI * 5 / 8; await Q.frames(1, ['KeyW', ...(n % 45 < 4 ? ['Space'] : [])]); const d = Math.hypot(W.p.x - s.x, W.p.z - s.z, W.p.y - s.y); far = Math.max(far, d); if (d > 40) { out_at = n; break; } }
  W._gate = g; out.push(`${z} ${at.map(Math.round)}: ${out_at == null ? 'STILL SHUT IN, far ' + Math.round(far) : 'out after ' + (out_at / 60).toFixed(1) + ' s, now ' + Q.local(z, [W.p.x, W.p.y, W.p.z]).map(Math.round)}`);
}
return out.join('\n');
