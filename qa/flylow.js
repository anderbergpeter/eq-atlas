// free flight pressed down onto the streets from many places: does the camera ever get under the street? @zone
const [z] = ARG, a = atlas, W = a.walk, K = a.rig.keys, d = await (await fetch('data/maps/' + z + '.json')).json();
const spots = []; for (const l of d.labels) { if (spots.every((s) => Math.hypot(s[0] - l[0], s[2] - l[1]) > 90)) spots.push([l[0], l[2], l[1]]); if (spots.length >= 24) break; }
await Q.stand(z, spots[0], { wait: 3000 }); W.stop(); await Q.idle(); a.rig.setFree(true);
const bad = []; let tried = 0, lowest = 1e9;
for (let n = 0; n < spots.length; n++) {
  const w = Q.world(z, spots[n]); await Q.gather(w[0], w[2], 60); const c = a.camera || a.rig.cam;
  c.position.set(w[0], w[1] + 14, w[2]); a.rig.free.v.set(0, 0, 0);
  for (let i = 0; i < 100; i++) {
    a.rig.free.yaw = (n * 1.3 + Math.floor(i / 25) * 1.57); a.rig.free.pitch = -.5; K.clear(); K.add('KeyQ'); if (i > 20) K.add('KeyW'); a.rig.update(1 / 30); K.clear();
    if (i % 4 === 3) { const p = c.position; await Q.gather(p.x, p.z, 8); tried++; const floorAt = (y) => { const f = W.floor(p.x, p.z, y), g = W.land(p.x, p.z, y); return Math.max(f, g <= y ? g : -1e9); };
      // under a street: nothing to stand on below the eye, and a floor just over it
      const below = floorAt(p.y + .1), above = floorAt(p.y + 8); if (below < p.y - 25 && above > p.y + .1) { bad.push({ from: spots[n].map(Math.round), at: Q.local(z, [p.x, p.y, p.z]), floorOver: Math.round((above - p.y) * 10) / 10 }); break; } }
  }
}
a.rig.setFree(false);
return { spots: spots.length, checks: tried, under: bad.length, examples: bad.slice(0, 6) };
