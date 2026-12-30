// QA-073 again: where exactly is a swimmer thrown up? try keys and headings about the spot
(async () => { const A = atlas, W = A.walk, K = A.rig.keys, s = (ms) => new Promise((r) => setTimeout(r, ms)); A.walk.stop(); await Q.idle(); if (A.mode !== 'world') await A.leave();
  await Q.stand('lakerathe', [-48666, 0, -8134], { world: true, wait: 3000 }); W._gate = () => {}; for (let i = 0; i < 200 && !W.gather(-48666, -8134, 200); i++) await s(100); await s(3000);
  const sets = [['KeyW'], ['KeyW', 'KeyQ'], ['KeyQ'], ['KeyW', 'Space'], ['KeyS', 'KeyQ'], ['KeyA', 'KeyQ'], ['KeyD', 'KeyQ'], ['KeyW', 'ShiftLeft', 'KeyQ']]; const hits = []; let tries = 0;
  for (const dx of [-3, 0, 3]) for (const dz of [-3, 0, 3]) for (const dy of [-4, 0, 4]) for (const keys of sets) for (let h = 0; h < 8; h++) { W.p.set(-48601 + dx, -171 + dy, -8111 + dz); W.v.set(0, 0, 0); W.swim = true; W.ground = false; W.yaw = h * Math.PI / 4; W.pitch = 0; tries++;
    for (let f = 0; f < 22; f++) { const prev = W.p.clone(); K.clear(); for (const c of keys) K.add(c); W.update(1 / 30); K.clear(); if (W.p.y - prev.y > 50) { hits.push({ keys: keys.join('+'), yaw: h * 45, from: [prev.x, prev.y, prev.z].map((v) => Math.round(v * 10) / 10), to: [W.p.x, W.p.y, W.p.z].map(Math.round), start: [-48601 + dx, -171 + dy, -8111 + dz], frame: f }); break; } } }
  return { tries, n: hits.length, hits: hits.slice(0, 4) }; })
