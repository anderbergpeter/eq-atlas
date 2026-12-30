// walk down from A's sign to B's, keep the steps really taken, and walk those back up; report drops and where it stops
const W = atlas.walk, a = atlas; const [A, B] = ARG; const e = a.exits.find((x) => x.a === A && x.b === B), f = a.exits.find((x) => x.a === B && x.b === A);
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; await Q.frames(150);
const rec = []; const u = W.update; W.update = function (...x) { const r = u.apply(this, x); const l = rec[rec.length - 1]; if (this.ground && (!l || Math.hypot(this.p.x - l[0], this.p.z - l[2]) > 3)) rec.push([this.p.x, this.p.y, this.p.z]); return r; };
const r1 = await Q.go([f.x, f.y, f.z], { D: 8, max: 90000, tries: 3, tol: 20, ytol: 40, drop: 14 }); W.update = u;
const drops = []; for (let i = 1; i < rec.length; i++) { const d = rec[i - 1][1] - rec[i][1]; if (d > 6) drops.push([i, Math.round(d), Q.local(B, rec[i]).map(Math.round)]); }
const back = rec.slice().reverse(); if (!back.length) return 'nothing recorded ' + r1.r; await Q.stand(B, back[0], { world: true, wait: 2500 }); await Q.frames(100);
let k = 0, fails = [], still = 0, best = 1e9;
for (let n = 0; n < 30000 && k < back.length - 1; n++) {
  while (k < back.length - 1 && Math.hypot(back[k][0] - W.p.x, back[k][2] - W.p.z) < 3 && Math.abs(back[k][1] - W.p.y) < 5) { k++; best = 1e9; still = 0; }
  const t = back[k], dx = t[0] - W.p.x, dz = t[2] - W.p.z, d = Math.hypot(dx, dz) + Math.abs(t[1] - W.p.y);
  if (d < best - .2) { best = d; still = 0; } else still++;
  if (still > 240) { const L = (q) => Q.local(B, q).map(Math.round); fails.push({ at: k, me: L([W.p.x, W.p.y, W.p.z]), want: L(t), rise: Math.round(t[1] - W.p.y) }); if (fails.length > 4) break; const skip = back[Math.min(k + 6, back.length - 1)]; k = Math.min(k + 6, back.length - 1); W.p.set(skip[0], skip[1] + .3, skip[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); still = 0; best = 1e9; await Q.frames(10); continue; }
  W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ['KeyW', ...(still > 30 && still % 30 < 5 ? ['Space'] : [])]);
}
W._gate = g;
return `down ${A}>${B}: ${r1.r}, ${rec.length} steps, y ${Math.round(rec[0][1])} to ${Math.round(rec[rec.length - 1][1])}, drops over 6: ${JSON.stringify(drops.slice(0, 6))}\nback up: reached ${k} of ${back.length - 1}; stops ${JSON.stringify(fails)}`;
