// straight walks through Karnor's entrance, both ways, every 4 ft, and how low one gets
const W = atlas.walk, out = [], bad = [];
for (let z = -49; z <= 11; z += 4) for (const [from, to] of [[-300, -250], [-250, -300]]) {
  await Q.stand('karnor', [from, 0, z], { wait: z === -49 ? 3000 : 300 }); const t = Q.world('karnor', [to, 0, z]); let low = 0, n = 0;
  for (; n < 200 && Math.abs(Q.pos().local[0] - to) > 4; n++) { W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); const y = Q.pos().local[1]; if (y < low) low = y; }
  const end = Q.pos().local; const ok = Math.abs(end[0] - to) <= 6 && low > -1; out.push(ok); if (!ok) bad.push({ z, from, low, end });
}
return { walks: out.length, through: out.filter(Boolean).length, bad: bad.slice(0, 8) };
