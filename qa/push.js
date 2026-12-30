// walk straight at a point, jumping now and then, and say how far one gets: @zone @x,y,z @x,y,z
const [z, a, b] = ARG, P = (s) => s.split(',').map(Number); const W = atlas.walk; const out = {};
for (const jump of [false, true]) {
  await Q.stand(z, P(a), { wait: 2500 }); const t = Q.world(z, P(b)); let best = 1e9, i = 0;
  for (; i < 240; i++) { const d = Math.hypot(t[0] - W.p.x, t[2] - W.p.z); if (d < best) best = d; if (d < 3) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = 0; await Q.frames(1, jump && i % 25 < 3 ? ['KeyW', 'Space'] : ['KeyW']); }
  out[jump ? 'jumping' : 'walking'] = { closest: Math.round(best), end: Q.pos().local };
}
return out;
