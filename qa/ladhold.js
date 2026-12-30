// is it the drift? climb while being held a given distance from the ladder line, on eight sides of it: @zone @index
const W = atlas.walk; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const [s, i] = [ARG[0], +ARG[1]]; const o = atlas.W.zones[s], l = all[s][i];
const A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
await Q.stand(s, [l[0] + 6, l[1], l[2]]); await Q.gather(A[0], A[2], 30);
const roofs = [];
for (const R of [0, 1.5, 3]) for (let k = 0; k < (R ? 8 : 1); k++) {
  const th = k * Math.PI / 4, dx = Math.cos(th) * R, dz = Math.sin(th) * R;
  W.rung = null; W.p.set(A[0] + dx, A[1] + .5, A[2] + dz); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = Math.atan2(dx || -1, dz);
  let top = -1e9, same = 0;
  for (let n = 0; n < 900 && same < 60; n++) { const t = Math.max(0, Math.min(1, (W.p.y - A[1]) / (B[1] - A[1]))); W.rung = W.rung || { a: A, b: B }; W.p.x = A[0] + (B[0] - A[0]) * t + dx; W.p.z = A[2] + (B[2] - A[2]) * t + dz; await Q.frames(1, ['KeyW']); if (W.p.y > top + .05) { top = W.p.y; same = 0; } else same++; if (!W.rung) break; }
  roofs.push([R, k * 45, Math.round(top - B[1])]); if (top >= B[1] - .5) { let land = null; const ends = new Set(); const p0 = W.p.clone(), y0 = W.yaw; for (let t = 0; t < 8 && land == null; t++) { W.p.copy(p0); W.v.set(0, 0, 0); W.rung = { a: A, b: B }; W.yaw = y0 + t * Math.PI / 4; if (ARG[2]) await Q.frames(1, ['Space']); for (let n = 0; n < 60; n++) await Q.frames(1, ['KeyW']); ends.add((W.ground ? 'ground' : W.rung ? 'rung' : 'air') + Math.round(W.p.y - B[1])); if (W.ground && W.p.y >= B[1] - (B[1] - A[1]) * .35) land = t * 45; } return s + ' ' + i + ': reaches the top when held ' + R + ' off the line toward ' + k * 45 + ' deg; then ' + (land == null ? 'finds no floor to step onto' : 'steps onto a floor') + ' [' + [...ends].join(' ') + ']'; }
}
return s + ' ' + i + ': no held position gets past; best ' + Math.max(...roofs.map((r) => r[2])) + ' from the top';
