// the two plates under Erudin: walk on to each from four sides with the forward key
(async () => { const A = atlas, W = A.walk, Z = A.W.zones.erudnext; const out = []; const L = (p) => [Math.round(p.x - Z.off[0]), Math.round(p.y - Z.y), Math.round(p.z - Z.off[1])];
  const pads = A.exits.filter((e) => e.k === 'pad' && e.a === 'erudnext');
  for (const e of pads) { const at = e.at ? [e.at[0], e.at[2], e.at[1]] : [e.x, e.y, e.z];
    await Q.stand('erudnext', at, { world: true, wait: 2500 });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const s = [at[0] + dx * 18, at[1], at[2] + dz * 18]; W.rung = null; W.p.set(s[0], s[1] + 2, s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.gather(s[0], s[2], 30); W.yaw = Math.atan2(dx, dz); await Q.frames(15); const p0 = L(W.p); let jumped = null;
      for (let f = 0; f < 45 && !jumped; f++) { const b = W.p.clone(); await Q.frames(1, ['KeyW']); await Q.idle(); if (Math.abs(W.p.y - b.y) > 15 || W.p.distanceTo(b) > 25) jumped = [L(b), L(W.p)]; }
      for (let f = 0; f < 30; f++) await Q.frames(1); out.push({ pad: L({ x: at[0], y: at[1], z: at[2] }), from: p0, jumped, stays: L(W.p) }); } }
  return { n: pads.length, keys: pads[0] && Object.keys(pads[0]), out }; })
