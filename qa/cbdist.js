// from the water at each ladder to the way up: how far. @x,z ...
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk; const out = [];
for (const a of ARG) { const [x, z] = a.split(',').map(Number);
  await Q.stand(s, [x, -16.7, z]); W.p.set(x + w0.off[0], w0.y - 16.7, z + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(10);
  const g = await Q.go([-456 + w0.off[0], w0.y - 1, -161 + w0.off[1]], { D: 5, max: 40000, tries: 2, drop: 14, tol: 10, ytol: 6, frames: 4000 });
  out.push(a + ' ' + g.r + ' ' + g.total + ' end ' + Q.pos().local.join(','));
}
return out.join(' | ');
