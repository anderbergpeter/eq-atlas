const W = atlas.walk; const p = Q.world('qeynos', [419, 16, -444]); await Q.stand('qeynos', p, { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {};
W.rung = null; W.p.set(p[0], p[1] + .3, p[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.trail = []; W.far = null; W.hunt = null;
await Q.frames(30); const s = W.p.clone(); let at = null, far = 0;
for (let n = 0; n < 1800; n++) { W.yaw = Math.floor(n / 90) * Math.PI * 5 / 8; await Q.frames(1, ['KeyW', ...(n % 45 < 4 ? ['Space'] : [])]); const d = Math.hypot(W.p.x - s.x, W.p.z - s.z, W.p.y - s.y); far = Math.max(far, d); if (d > 40) { at = n; break; } }
W._gate = g; return `qeynos pit: settles ${Q.local('qeynos', [s.x, s.y, s.z]).map(Math.round)}, ${at == null ? 'still shut in, far ' + Math.round(far) : 'out after ' + (at / 60).toFixed(1) + ' s'}`;
