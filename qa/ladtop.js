// climb one ladder as far as it goes from its best side, then try every heading there: @zone @index
const W = atlas.walk; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const [s, i] = [ARG[0], +ARG[1]]; const o = atlas.W.zones[s], l = all[s][i];
const A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
await Q.stand(s, [l[0] + 6, l[1], l[2]]);
const off = () => { const t = Math.max(0, Math.min(1, (W.p.y - A[1]) / (B[1] - A[1]))); return Math.round(Math.hypot(A[0] + (B[0] - A[0]) * t - W.p.x, A[2] + (B[2] - A[2]) * t - W.p.z) * 10) / 10; };
const put = async (k, R) => { const th = k * Math.PI / 4, x = A[0] + Math.cos(th) * R, z = A[2] + Math.sin(th) * R; await Q.gather(x, z, 30); let fl = W.floor(x, z, A[1] + 8); if (atlas.mode === 'world') fl = Math.max(fl, W.land(x, z, A[1])); const y = Math.abs(fl - A[1]) < 10 ? fl : A[1]; W.rung = null; W.p.set(x, y + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = Math.atan2(-(A[0] - x), -(A[2] - z)); W.pitch = .4; await Q.frames(10); };
const up = async () => { let top = -1e9, same = 0, n = 0, on = false; for (; n < 1200; n++) { const y = W.p.y; await Q.frames(1, ['KeyW']); if (W.rung) on = true; if (W.p.y > top + .05) { top = W.p.y; same = 0; } else same++; if (on && !W.rung && W.ground && W.p.y >= B[1] - 3) return { ok: true, top, n }; if (same > 90) break; } return { ok: false, top, n, on }; };
let best = null;
for (let k = 0; k < 8; k++) { await put(k, 6); const c = await up(); if (c.ok) return s + ' ' + i + ': UP from side ' + k + ' after ' + c.n + ' frames, ground ' + Math.round(W.p.y - B[1]); if (!best || c.top > best.top) best = { ...c, k }; }
await put(best.k, 6); await up();
const at = { from: Math.round(W.p.y - B[1]), off: off(), rung: !!W.rung, roof: Math.round((W.over(W.p.x, W.p.z, W.p.y + 2)[0] - W.p.y) * 10) / 10 };
let turned = null; const p0 = W.p.clone(), r0 = W.rung, y0 = W.yaw;
for (let t = 1; t < 8 && !turned; t++) { W.p.copy(p0); W.rung = r0; W.v.set(0, 0, 0); W.yaw = y0 + t * Math.PI / 4; const c = await up(); if (c.ok) turned = t * 45; }
if (!turned) { W.p.copy(p0); W.rung = r0; W.yaw = y0; W.v.set(0, 0, 0); W.pitch = .5; await Q.frames(2); }
let jumped = null; if (!turned) { for (let t = 0; t < 8 && !jumped; t++) { W.p.copy(p0); W.rung = r0; W.v.set(0, 0, 0); W.yaw = y0 + t * Math.PI / 4; await Q.frames(1, ['Space']); for (let n = 0; n < 90; n++) await Q.frames(1, ['KeyW', ...(n < 20 ? ['Space'] : [])]); if (W.ground && W.p.y >= B[1] - 3) jumped = t * 45; } W.p.copy(p0); W.rung = r0; W.yaw = y0; W.pitch = .5; W.v.set(0, 0, 0); await Q.frames(2); await Q.draw(1500); }
return s + ' ' + i + ': best side ' + best.k + ' highest ' + Math.round(best.top - B[1]) + ' | ' + JSON.stringify(at) + (turned ? ' | UP after turning ' + turned : jumped != null ? ' | up only by jumping off, heading ' + jumped : ' | stuck');
