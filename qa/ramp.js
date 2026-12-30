// walk straight from a spot, with and without the new rule, and tell where the rule says no
(async (town, from, yaw, frames) => { const A = atlas, W = A.walk; const real = W.below.bind(W); const R = (v) => Math.round(v * 10) / 10;
  await Q.stand(town, from, { world: true, wait: 1500 }); const g0 = W._gate; W._gate = () => {}; const out = {};
  for (const rule of [1, 0]) { const no = []; W.below = rule ? (x, z, y) => { const v = real(x, z, y); if (v && no.length < 40) no.push([R(x), R(y), R(z), v]); return v; } : () => 0;
    W.rung = null; W.p.set(from[0], from[1] + .3, from[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.swim = false; W.from = null; W.yaw = yaw; await Q.frames(10); const tr = [];
    for (let f = 0; f < frames; f++) { await Q.frames(1, ['KeyW', ...(window.__jump && f % 22 < 4 ? ['Space'] : [])]); if (f % 10 === 0) tr.push([R(W.p.x), R(W.p.y), R(W.p.z), W.ground ? 'g' : 'a', W.soil ? 'soil' : '']); }
    out[rule ? 'withRule' : 'without'] = { end: [W.p.x, W.p.y, W.p.z].map(R), tr, no: no.slice(-6) }; }
  W.below = real; W._gate = g0; return out; })
