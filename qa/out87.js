// from a spot in the water: swim eight ways, rising, and jump out: how far does one get, how high?
window.__out = async (zone, p, budget = 80000) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)), Z = A.W.zones[zone]; const L = () => Q.local(zone, [W.p.x, W.p.y, W.p.z]).map(Math.round);
  const g0 = W._gate; W._gate = () => {}; await Q.stand(zone, p, { wait: 2500 }); const out = [];
  for (let k = 0; k < 8; k++) { W.p.set(Z.off[0] + p[0], Z.y + p[1], Z.off[1] + p[2]); W.v.set(0, 0, 0); W.swim = true; W.wet = -100; W.rung = null; W.ground = false; W.from = null; W.hold = null; W.safe = W.p.clone(); W.pitch = 0; W.yaw = k * Math.PI / 4; await Q.frames(5); let far = 0, high = -1e9, dry = null;
    for (let i = 0; i < 260; i++) { await Q.frames(1, i % 30 < 24 ? ['KeyW', 'Space'] : ['KeyW']); const q = L(); high = Math.max(high, q[1]); far = Math.max(far, Math.hypot(q[0] - p[0], q[2] - p[2])); if (!W.swim && W.ground && !dry) dry = q.join(' '); }
    out.push([k * 45, Math.round(far), Math.round(high), dry, L().join(' ')]); }
  W._gate = g0; return out; };
