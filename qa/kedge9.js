// stand in the tunnel as a walker and look both ways: @z @yawDeg
const W = atlas.walk; const s = 'cauldron', o = atlas.W.zones[s];
const p = [1040 + o.off[0], o.y - 333, +ARG[0] + o.off[1]];
await Q.stand(s, p, { world: true }); W.p.set(...p); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(20);
await Q.look(+ARG[1], 0); await Q.draw(3000);
return Q.pos();
