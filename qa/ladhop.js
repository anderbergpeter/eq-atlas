// at the very top (held in the hatch): let go with Space, tap Forward a little, and see where one lands: @zone @index
const W = atlas.walk; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const [s, i] = [ARG[0], +ARG[1]]; const o = atlas.W.zones[s], l = all[s][i];
const A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
await Q.stand(s, [l[0] + 6, l[1], l[2]]); await Q.gather(A[0], A[2], 30);
for (const R of [0, 1.5, 3]) for (let k = 0; k < (R ? 8 : 1); k++) {
  const th = k * Math.PI / 4, dx = Math.cos(th) * R, dz = Math.sin(th) * R; W.rung = null; W.p.set(A[0] + dx, A[1] + .5, A[2] + dz); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.from = null; W.yaw = 0;
  let same = 0, top = -1e9;
  for (let n = 0; n < 900 && same < 40; n++) { const t = Math.max(0, Math.min(1, (W.p.y - A[1]) / (B[1] - A[1]))); W.rung = W.rung || { a: A, b: B }; W.p.x = A[0] + (B[0] - A[0]) * t + dx; W.p.z = A[2] + (B[2] - A[2]) * t + dz; await Q.frames(1, ['KeyW']); if (W.p.y > top + .05) { top = W.p.y; same = 0; } else same++; }
  if (top < B[1] - .5) continue;
  const p0 = W.p.clone(); const land = {}; 
  for (const tap of [0, 4, 8, 14, 22]) for (let t = 0; t < 8; t++) { W.p.copy(p0); W.v.set(0, 0, 0); W.rung = { a: A, b: B }; W.ground = false; W.yaw = t * Math.PI / 4; await Q.frames(1, ['Space']); for (let n = 0; n < tap; n++) await Q.frames(1, ['KeyW']); for (let n = 0; n < 70; n++) await Q.frames(1); const h = (W.ground ? '' : W.rung ? 'rung ' : 'air ') + Math.round(W.p.y - B[1]); land[h] = (land[h] || 0) + 1; }
  return s + ' ' + i + ' from the top, lands (height to the ladder top x times of 40): ' + Object.entries(land).sort((a, b) => b[1] - a[1]).map(([h, n]) => h + 'x' + n).join(' ');
}
return s + ' ' + i + ': top not reached';
