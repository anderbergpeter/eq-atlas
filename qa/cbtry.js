// real walker: from the nearest water spot 30-90 away, get out to each dry spot. @x,z ...
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk; const out = [];
for (const a of ARG) { const [x, z] = a.split(',').map(Number);
  const near = window.__cb.filter((p) => p[2] === -12.1).map((p) => [Math.hypot(p[0] - x, p[1] - z), p]).filter((q) => q[0] > 25).sort((p, q) => p[0] - q[0]);
  if (!near.length) continue; const p = near[0][1];
  await Q.stand(s, [p[0], -16.7, p[1]]); W.p.set(p[0] + w0.off[0], w0.y - 16.7, p[1] + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(15); const sw = !!W.swim;
  let first = null, low = null; const g = await Q.go([x + w0.off[0], w0.y - 1, z + w0.off[1]], { D: 4, max: 30000, tries: 2, drop: 14, tol: 9, ytol: 6, frames: 2500, step: () => { if (W.swim) { low = Q.pos().local; first = null; } else if (W.ground && !first && W.p.y - w0.y > -3) first = Q.pos().local; } });
  const e = Q.pos(); let top = e.local[1]; const E = W.p.clone(); for (let k = 0; k < 16 && top < -1; k++) { W.p.copy(E); W.v.set(0, 0, 0); for (let i = 0; i < 60; i++) { W.yaw = k * Math.PI / 8; await Q.frames(1, i % 20 < 4 ? ['KeyW', 'Space'] : ['KeyW']); if (W.ground && !W.swim) top = Math.max(top, W.p.y - w0.y); } } out.push(a + ' from ' + p[0] + ',' + p[1] + ' swim ' + sw + ': ' + g.r + ' end ' + e.local.join(',') + (e.ground ? '' : ' (not on ground)') + (e.swim ? ' swim' : '') + ' walked ' + g.total + ' | last swim ' + low + ' first dry ' + first + ' best ground ' + Math.round(top));
}
return out.join(' | ');
