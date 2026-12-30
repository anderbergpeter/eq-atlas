const W = atlas.walk, Z = 'kael'; const p = ARG.slice(0, 3).map(Number);
await Q.stand(Z, p); const w = Q.world(Z, p); W.p.set(w[0], w[1] + .3, w[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = +ARG[3] * Math.PI / 180; W.pitch = +ARG[4] || 0; await Q.frames(30); W._look(0); await Q.draw(1500); return JSON.stringify(Q.pos());
