// can one get away from a spot? sixteen ways with forward and jump. spot(zoneForOffset, [x, y, z] relative to it, frames)
(async (zone, rel, frames) => { const A = atlas, W = A.walk, Z = A.W.zones[zone]; const q = [rel[0] + Z.off[0], rel[1] + Z.y, rel[2] + Z.off[1]];
  await Q.stand(zone, q, { world: true, wait: 2000 }); const g0 = W._gate; W._gate = () => {}; for (let n = 0; n < 40; n++) await Q.frames(1);
  const p0 = W.p.clone(), R = (v) => Math.round(v * 10) / 10, ways = [];
  for (let k = 0; k < 16; k++) { W.p.copy(p0); W.v.set(0, 0, 0); W.safe = p0.clone(); W.yaw = k * Math.PI / 8; for (let n = 0; n < frames; n++) await Q.frames(1, ['KeyW', ...(n % 22 < 5 ? ['Space'] : [])]); ways.push([Math.round(k * 22.5), Math.round(Math.hypot(W.p.x - p0.x, W.p.z - p0.z)), R(W.p.y - p0.y), W.swim ? 'swim' : W.ground ? '' : 'air']); }
  W.p.copy(p0); W.v.set(0, 0, 0); W._gate = g0;
  return { at: [R(p0.x), R(p0.y), R(p0.z)], rel: [R(p0.x - Z.off[0]), R(p0.y - Z.y), R(p0.z - Z.off[1])], swim: W.swim, wet: !!W.water(p0), ceil: R(W.over(p0.x, p0.z, p0.y + .5)[0] - p0.y), land: R(A.land(p0.x, p0.z) - p0.y), ways }; })
