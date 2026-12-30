// walk or swim from a to b (zone-local, cabeast/cabwest share it) with the game's own walking code
window.__cw = async () => { const A = atlas, W = A.walk, K = A.rig.keys, s = (ms) => new Promise((r) => setTimeout(r, ms)), o = A.W.zones.cabeast.off, Y = 94.8;
  const L = () => [Math.round(W.p.x - o[0]), Math.round(W.p.y - Y), Math.round(W.p.z - o[1])];
  const ready = async (x, z, r = 120) => { for (let n = 0; n < 60 && !W.gather(o[0] + x, o[1] + z, r); n++) await s(100); };
  const floors = (x, z, top = 12) => { const out = []; let y = Y + top; for (let i = 0; i < 4; i++) { const f = W.floor(o[0] + x, o[1] + z, y); if (f < -1e8) break; out.push(Math.round(f - Y)); y = f - 3; } return out; };
  const go = async (from, to, frames = 500, swim = false) => { W.p.set(o[0] + from[0], Y + from[1], o[1] + from[2]); W.v.set(0, 0, 0); W.swim = swim; W.rung = null; W.ground = false; W.from = null; W.hold = null; W.wet = -100; W.safe = W.p.clone(); W.pitch = 0; await Q.frames(10); const s0 = L(); let k = 0, sw = 0, jumpAt = null;
    for (let i = 0; i < frames && k < to.length; i++) { const t = to[k], dx = o[0] + t[0] - W.p.x, dz = o[1] + t[2] - W.p.z, dy = Y + t[1] - W.p.y; if (Math.hypot(dx, dz) < 6) { k++; continue; } const b = W.p.clone(); W.yaw = Math.atan2(-dx, -dz); const keys = ['KeyW']; if (W.swim && dy > 3) keys.push('Space'); if (W.swim && dy < -3) keys.push('KeyQ'); await Q.frames(1, keys); if (W.swim) sw++; if (W.p.distanceTo(b) > 25 && !jumpAt) jumpAt = [L()]; }
    return { from: s0, end: L(), got: k === to.length, swamFrames: sw, jumpAt }; };
  return { L, ready, floors, go }; };
