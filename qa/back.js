// walk B to A the game's way, keep the steps, then walk those very steps back: does the passage go both ways?
const W = atlas.walk, a = atlas; const [A, B] = ARG; const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json();
const c = cams.find((x) => x.key === A + '-' + B), d = cams.find((x) => x.key === B + '-' + A);
const feet = (z, v) => Q.world(z, [v.eye[0], v.eye[1] - (v.len > 0 ? 9 : 6) + .6, v.eye[2]]);
const s = feet(B, d), legs = [Q.world(B, d.at), Q.world(A, c.at), feet(A, c)];
await Q.stand(B, s, { world: true, wait: 2500 }); W.from = null; W.rung = null; W.p.set(s[0], s[1], s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(90);
const rec = [[W.p.x, W.p.y, W.p.z]]; const u = W.update; W.update = function (...x) { const r = u.apply(this, x); const l = rec[rec.length - 1]; if ((this.ground || this.swim) && Math.hypot(this.p.x - l[0], this.p.z - l[2]) > 3) rec.push([this.p.x, this.p.y, this.p.z]); return r; };
const reached = []; for (const g of legs) { await Q.go(g, { D: 6, max: 60000, tries: 3, tol: 10, ytol: 30, drop: 14 }); reached.push(Math.round(Math.hypot(W.p.x - g[0], W.p.z - g[2]))); if (a.mode !== 'world') break; }
W.update = u; const L = (p) => Q.local(A, p).map(Math.round);
const up = Math.round(Math.max(...rec.map((p) => p[1])) - Math.max(rec[0][1], rec[rec.length - 1][1]));
const back = rec.slice().reverse(); await Q.stand(A, back[0], { world: true, wait: 2500 }); W.p.set(back[0][0], back[0][1] + .3, back[0][2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(60);
let k = 0, fails = [], still = 0, best = 1e9;
for (let n = 0; n < 30000 && k < back.length - 1; n++) {
  while (k < back.length - 1 && Math.hypot(back[k][0] - W.p.x, back[k][2] - W.p.z) < 3 && Math.abs(back[k][1] - W.p.y) < 5) { k++; best = 1e9; still = 0; }
  const t = back[k], dx = t[0] - W.p.x, dz = t[2] - W.p.z, dd = Math.hypot(dx, dz) + Math.abs(t[1] - W.p.y);
  if (dd < best - .2) { best = dd; still = 0; } else still++;
  if (still > 240) { fails.push({ at: k, me: L([W.p.x, W.p.y, W.p.z]), want: L(t) }); if (fails.length > 3) break; k = Math.min(k + 6, back.length - 1); const q = back[k]; W.p.set(q[0], q[1] + .3, q[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); still = 0; best = 1e9; await Q.frames(10); continue; }
  W.yaw = Math.atan2(-dx, -dz); await Q.frames(1, ['KeyW', ...(still > 30 && still % 30 < 5 ? ['Space'] : [])]);
}
return `${B}>${A}: legs left ${reached.join('/')}, ${rec.length} steps, rises ${up} over its ends; back to ${B}: ${k} of ${back.length - 1}, stops ${JSON.stringify(fails.slice(0, 3))}`;
