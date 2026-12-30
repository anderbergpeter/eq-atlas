// walk the way up with the real walker and note where one is: x,y,z swim ground water
const s = 'crushbone', w0 = atlas.W.zones[s], W = atlas.walk;
await Q.stand(s, [-280, -16.7, -72]); W.p.set(-280 + w0.off[0], w0.y - 16.7, -72 + w0.off[1]); W.v.set(0, 0, 0); await Q.frames(10);
let n = 0, was = null; const log = [];
const g = await Q.go([-456 + w0.off[0], w0.y - 1, -161 + w0.off[1]], { D: 4, max: 40000, tries: 2, drop: 14, tol: 9, ytol: 6, frames: 2500, step: () => { const L = W.water(W.p), st = (W.swim ? 'swim' : W.ground ? 'ground' : 'air'); if (st !== was || n % 90 === 0) { if (log.length < 60) log.push(Q.pos().local.map(Math.round).join(',') + ' ' + st + ' water ' + (L > -1e8 ? Math.round(L - w0.y) : 'none')); was = st; } n++; } });
return g.r + ' ' + g.total + '\n' + log.join('\n');
