// stand in the outer hall before Karnor's and look in toward the captain
const a = window.atlas, W = a.walk;
const p = await Q.stand('karnor', [-305, 0, -5], { wait: 7000 });
await Q.gather(W.p.x, W.p.z, 90);
const t = Q.world('karnor', [+ARG[0] || -250, 0, +ARG[1] || -40]);
W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = +ARG[2] || 0;
await Q.frames(10); await Q.draw(2500);
return { p, after: Q.pos() };
