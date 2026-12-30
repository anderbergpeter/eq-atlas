// walk east across the slot at several places and note how low one gets
const a = window.atlas, W = a.walk, out = [];
for (const z of [-40, -28, -14, 0, 8]) {
  await Q.stand('karnor', [-296, 0, z], { wait: 1500 });
  let low = 0, air = 0; const t = Q.world('karnor', [-240, 0, z]); let n = 0;
  const land = [-282, -278].map((x) => { const p = Q.world('karnor', [x, 0, z]); return Math.round((W.land(p[0], p[2], p[1]) - p[1]) * 10) / 10; });
  for (; n < 150 && Q.pos().local[0] < -262; n++) { W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); const l = Q.pos().local; if (l[1] < low) low = l[1]; if (!W.ground) air++; }
  out.push({ z, landUnderSlot: land, lowest: low, framesInAir: air, end: Q.pos().local });
}
return out;
