// random walking from where one stands: how soon is one on dry ground well above the start? getout(walks)
(async (walks) => { const A = atlas, W = A.walk; const g0 = W._gate; W._gate = () => {}; const p0 = W.p.clone(); let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const out = [], R = (v) => Math.round(v); let maxUp = -1e9, reach = 0, lowStand = [];
  for (let w = 0; w < walks; w++) { W.p.copy(p0); W.v.set(0, 0, 0); W.safe = p0.clone(); let ok = null;
    for (let leg = 0; leg < 30 && !ok; leg++) { W.yaw = rnd() * 6.283; const up = rnd() < .6; for (let n = 0; n < 45; n++) { await Q.frames(1, ['KeyW', ...(up && n % 22 < 5 ? ['Space'] : [])]); }
      maxUp = Math.max(maxUp, W.p.y - p0.y); reach = Math.max(reach, Math.hypot(W.p.x - p0.x, W.p.z - p0.z));
      if (W.ground && !W.swim && W.p.y - p0.y > 2.5) ok = { walk: w, leg, at: [W.p.x, W.p.y, W.p.z].map(R) };
      const c = W.over(W.p.x, W.p.z, W.p.y + .5)[0] - W.p.y; if (W.ground && c < 5.3 && lowStand.length < 5) lowStand.push([R(W.p.x), R(W.p.y), R(W.p.z), Math.round(c * 10) / 10]); }
    if (ok) out.push(ok); }
  W._gate = g0; W.p.copy(p0); W.v.set(0, 0, 0); return { walks, gotOut: out.length, first: out.slice(0, 3), maxUp: R(maxUp), reach: R(reach), lowStand }; })
