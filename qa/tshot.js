// picture: stand at the approach (local of the zone, A) looking at the trap (B)
const W = atlas.walk; const [z, ...n] = ARG; const v = n.map(Number), a = v.slice(0, 3), b = v.slice(3, 6);
await Q.stand(z, a, { wait: 2000 }); const wa = Q.world(z, a), wb = Q.world(z, b); const g = W._gate; W._gate = () => {};
W.p.set(wa[0], wa[1] + .3, wa[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = Math.atan2(-(wb[0] - wa[0]), -(wb[2] - wa[2])); W.pitch = -.15; await Q.frames(30); W._look(0); await Q.draw(2000); W._gate = g; return z;
