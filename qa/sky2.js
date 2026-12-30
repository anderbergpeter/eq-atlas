const W = atlas.walk; const out = {};
await Q.stand('skyshrine', [318, 45, -582]);
const swim = async (tx, tz, n = 400, up = false) => { const t = Q.world('skyshrine', [tx, 0, tz]); let last = 0; for (let i = 0; i < n; i++) { if (atlas.zoneIn !== 'skyshrine' || W.hold || atlas.busy) break; const d = Math.hypot(t[0] - W.p.x, t[2] - W.p.z); if (d < 4) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = 0; await Q.frames(1, up ? ['KeyW', 'Space'] : ['KeyW']); } return Q.pos().local.join(',') + (W.swim ? ' swim' : W.ground ? ' ground' : ' air'); };
out.a = await swim(318, -900); out.b = await swim(150, -700); out.c = await swim(500, -700); out.d = await swim(318, -640);
return out;
