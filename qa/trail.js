// walk down from A's sign to B's, keep the steps really taken, and walk those back up; report drops and where it stops
const W = atlas.walk, a = atlas; const [A, B] = ARG; const e = a.exits.find((x) => x.a === A && x.b === B), f = a.exits.find((x) => x.a === B && x.b === A);
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; await Q.frames(150);
const rec = []; const u = W.update; W.update = function (...x) { const r = u.apply(this, x); const l = rec[rec.length - 1]; if (this.ground && (!l || Math.hypot(this.p.x - l[0], this.p.z - l[2]) > 3)) rec.push([this.p.x, this.p.y, this.p.z]); return r; };
const r1 = await Q.go([f.x, f.y, f.z], { D: 8, max: 90000, tries: 3, tol: 20, ytol: 40, drop: 14 }); W.update = u;
const drops = []; for (let i = 1; i < rec.length; i++) { const d = rec[i - 1][1] - rec[i][1]; if (d > 6) drops.push([i, Math.round(d), Q.local(B, rec[i]).map(Math.round)]); }
const back = rec.slice().reverse(); if (!back.length) return 'nothing recorded ' + r1.r; await Q.stand(B, back[0], { world: true, wait: 2500 }); await Q.frames(100);
const r = await Q.follow(back, { frames: 12000 }); const here = [W.p.x, W.p.y, W.p.z]; W._gate = g;
let k = 0, bd = 1e9; back.forEach((q, i) => { const d = Math.hypot(q[0] - here[0], q[2] - here[2]) + Math.abs(q[1] - here[1]); if (d < bd) { bd = d; k = i; } });
const L = (q) => q && Q.local(B, q).map((v) => Math.round(v * 10) / 10);
const tries = []; for (const ahead of [2, 5, 10]) for (const every of [0, 25]) { const t = back[Math.min(k + ahead, back.length - 1)]; W.p.set(here[0], here[1], here[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); let n = 0; for (; n < 160; n++) { const dx = t[0] - W.p.x, dz = t[2] - W.p.z; if (Math.hypot(dx, dz) < 2.5) break; W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ['KeyW', ...(every && n % every < 4 ? ['Space'] : [])]); } tries.push(`ahead ${ahead} jump ${every}: left ${Math.round(Math.hypot(t[0] - W.p.x, t[2] - W.p.z))}`); }
W.p.set(here[0], here[1], here[2]); W.v.set(0, 0, 0); const t = back[Math.min(k + 3, back.length - 1)]; W.yaw = Math.atan2(-(t[0] - here[0]), -(t[2] - here[2])); W.pitch = -.2; await Q.frames(5); W._look(0); await Q.draw(2000);
const info = `at ${k} of ${back.length}: path ${JSON.stringify(back.slice(Math.max(0, k - 2), k + 6).map(L))} roof ${Math.round(W.over(here[0], here[2], here[1] + .4)[0] - here[1])}\n${tries.join('; ')}`;
return info + `\ndown ${A}>${B}: ${r1.r} left=${r1.left}, ${rec.length} steps, y ${Math.round(rec[0][1])} to ${Math.round(rec[rec.length - 1][1])}, drops over 6: ${JSON.stringify(drops.slice(0, 6))}\nback up: ${r.r} now local(${B}) ${Q.local(B, here).map(Math.round)}, goal ${Q.local(B, back[back.length - 1]).map(Math.round)}, ev ${JSON.stringify(r.ev?.slice(0, 3))}`;
