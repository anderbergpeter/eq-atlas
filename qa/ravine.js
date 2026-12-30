// plan the way up from East Karana into Highpass Hold, then stop at points along it and look forward (ARG: index)
const W = atlas.walk;
if (!window.RAV) {
  await Q.stand('eastkarana', [7700, 656, 3079], { wait: 3000 });
  const goal = Q.world('highpass', [-84, 39, -559]);
  const g = await Q.plan(goal, { D: 8, max: 90000, tol: 16, ytol: 40, drop: 14 });
  window.RAV = g.path;
}
const p = window.RAV, i = Math.min(p.length - 2, Math.round((+ARG[0]) * (p.length - 1))), here = p[i], next = p[Math.min(p.length - 1, i + 6)];
await Q.stand('eastkarana', here, { world: true, wait: 3500 });
W.yaw = Math.atan2(-(next[0] - here[0]), -(next[2] - here[2])); W.pitch = .12; await Q.frames(8); await Q.draw(2500);
return { points: p.length, i, at: Q.pos(), highpass: Q.local('highpass', here).map(Math.round) };
