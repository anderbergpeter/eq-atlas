// from a start, one heading: walking only, then with jumps; print the way: @zone @worldStart @yawDeg
const W = atlas.walk; const p = ARG[1].split(',').map(Number); const out = [];
for (const jump of [false, true]) {
  await Q.stand(ARG[0], p, { world: true }); W.p.set(p[0], p[1] + .3, p[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = +ARG[2] * Math.PI / 180; await Q.frames(12); const tr = [];
  for (let t = 0; t < 105; t++) { await Q.frames(1, t < 60 ? ['KeyW', ...(jump && t % 22 < 5 ? ['Space'] : [])] : []); if (t % 4 === 0 && t < 72) { const l = Q.local(ARG[0], [W.p.x, W.p.y, W.p.z]).map(Math.round); tr.push(l.join(',') + (W.ground ? '' : '^') + ' h' + Math.round(Math.min(99, W.over(W.p.x, W.p.z, W.p.y + .5)[0] - W.p.y))); } }
  out.push((jump ? 'jumping: ' : 'walking: ') + tr.join(' | '));
}
return out.join('\n');
