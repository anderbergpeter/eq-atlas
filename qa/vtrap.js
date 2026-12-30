// check the trap flags of the entrance walk again, with zoning on: a place one can zone out of is no trap
const W = atlas.walk; const out = [];
const spots = [['crystal', [-11583, 193.3, 31519.9]], ['nurga', [51488.3, 831.1, -16620.9]], ['soldunga', [-19176.4, 60.1, -31631]], ['qeynos', [-70309.3, 35.8, -22284.1]]];
for (const [z, p] of spots) {
  await Q.stand(z, p, { world: true, wait: 2500 });
  const put = async (yaw) => { W.rung = null; W.p.set(p[0], p[1] + .3, p[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = yaw; await Q.frames(20); };
  await put(0); const settle = Q.pos(); let far = 0, zoned = null, way = null;
  for (let k = 0; k < 16 && far < 40 && !zoned; k++) for (const every of [20, 45, 0]) { await put(k * Math.PI / 8); const p0 = W.p.clone(); for (let n = 0; n < 90 && far < 40; n++) { await Q.frames(1, ['KeyW', ...(every && n % every < 5 ? ['Space'] : [])]); if (W.hold || Math.hypot(W.p.x - p0.x, W.p.z - p0.z) > 300) { zoned = atlas.zoneIn; break; } far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); } if (far >= 40 || zoned) { way = [k * 22.5, every]; break; } }
  out.push(`${z}: settles ${settle.local.join(',')} ground=${settle.ground} swim=${settle.swim} far=${Math.round(far)} zoned=${zoned} way=${way} ${far < 40 && !zoned ? 'STUCK' : 'free'}`);
}
return out.join('\n');
