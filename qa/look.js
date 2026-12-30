// stand at a local point of a zone and look at another: @zone @x,y,z @x,y,z [@pitch]
const [z, a, b, pitch = 0] = ARG, P = (s) => s.split(',').map(Number); const W = atlas.walk;
await Q.stand(z, P(a), { wait: 3500 }); const t = Q.world(z, P(b));
W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = +pitch; await Q.frames(6); await Q.draw(2500);
return Q.pos();
