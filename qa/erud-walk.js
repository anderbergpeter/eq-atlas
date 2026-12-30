window.__ew = async () => { const A = atlas, W = A.walk, K = A.rig.keys, s = (ms) => new Promise((r) => setTimeout(r, ms)), o = A.W.zones.erudnext.off;
  await Q.stand('erudnext', [240 + o[0], 55, 1180 + o[1]], { world: true, wait: 3000 }); for (let n = 0; n < 80 && !W.gather(o[0] + 240, o[1] + 1420, 250); n++) await s(100);
  const L = () => [Math.round(W.p.x - o[0]), Math.round(W.p.y), Math.round(W.p.z - o[1])];
  const put = (x, y, z) => { W.p.set(x + o[0], y, z + o[1]); W.v.set(0, 0, 0); W.swim = false; W.rung = null; W.ground = false; W.from = null; W.hold = null; W.safe = W.p.clone(); };
  const go = async (to, frames) => { const tr = [L()]; let k = 0; for (let i = 0; i < frames && k < to.length; i++) { const dx = to[k][0] + o[0] - W.p.x, dz = to[k][1] + o[1] - W.p.z; if (Math.hypot(dx, dz) < 9) { k++; continue; } const b = W.p.clone(); W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ["KeyW"]); if (W.p.distanceTo(b) > 25) { tr.push(['jump', L()]); k++; } if (i % 60 === 59) tr.push(L()); } return { reached: k + '/' + to.length, end: L(), tr }; };
  return { put, go, L }; };
