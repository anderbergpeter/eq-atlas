// walk down from A's sign to B's, keep the steps really taken, and walk those back up; report drops and where it stops
const W = atlas.walk, a = atlas; const [A, B] = ARG; const e = a.exits.find((x) => x.a === A && x.b === B), f = a.exits.find((x) => x.a === B && x.b === A);
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; await Q.frames(150);
const rec = []; const u = W.update; W.update = function (...x) { const r = u.apply(this, x); const l = rec[rec.length - 1]; if (this.ground && (!l || Math.hypot(this.p.x - l[0], this.p.z - l[2]) > 3)) rec.push([this.p.x, this.p.y, this.p.z]); return r; };
const r1 = await Q.go([f.x, f.y, f.z], { D: 8, max: 90000, tries: 3, tol: 20, ytol: 40, drop: 14 }); W.update = u;
const drops = []; for (let i = 1; i < rec.length; i++) { const d = rec[i - 1][1] - rec[i][1]; if (d > 6) drops.push([i, Math.round(d), Q.local(B, rec[i]).map(Math.round)]); }
const back = rec.slice().reverse(); if (!back.length) return 'nothing recorded ' + r1.r; await Q.stand(B, back[0], { world: true, wait: 2500 }); await Q.frames(100);
const L = (q) => Q.local(B, q).map((v) => Math.round(v)); const out = [];
for (const [s0, s1] of [[336, 366], [342, 358], [346, 356], [70, 100]]) for (const every of [0, 30]) {
  const p = back[s0]; W.p.set(p[0], p[1] + .3, p[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.gather(p[0], p[2], 30); await Q.frames(30);
  let k = s0 + 1, still = 0, best = 1e9; for (let n = 0; n < 2500 && k <= s1; n++) { const t = back[k], dx = t[0] - W.p.x, dz = t[2] - W.p.z, d = Math.hypot(dx, dz) + Math.abs(t[1] - W.p.y); if (Math.hypot(dx, dz) < 3 && Math.abs(t[1] - W.p.y) < 5) { k++; best = 1e9; still = 0; continue; } if (d < best - .2) { best = d; still = 0; } else still++; if (still > 200) break; W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ['KeyW', ...(every && n % every < 5 ? ['Space'] : [])]); }
  out.push(`${s0}-${s1} jump ${every}: got to ${k > s1 ? 'end' : k} me ${L([W.p.x, W.p.y, W.p.z])}`);
}
W._gate = g; return out.join('\n') + '\npath ' + JSON.stringify(back.slice(342, 358).filter((q, i) => i % 2 === 0).map(L));
