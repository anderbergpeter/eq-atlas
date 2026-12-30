// free camera at a local point: @zone @x,y,z @yawDeg @pitch
const [z, a0, yaw, pitch] = ARG, p = a0.split(',').map(Number), a = atlas, W = a.walk;
await Q.stand(z, [p[0], p[1] + 8, p[2]], { wait: 3000 }); W.stop(); await Q.idle(); a.rig.setFree(true);
const w = Q.world(z, p); a.rig.cam.position.set(w[0], w[1], w[2]); a.rig.free.v.set(0, 0, 0); a.rig.free.yaw = +yaw * Math.PI / 180; a.rig.free.pitch = +pitch;
await Q.draw(2500); const c = a.rig.cam.position; return Q.local(z, [c.x, c.y, c.z]);
