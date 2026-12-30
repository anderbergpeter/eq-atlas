// swim down from the surface of the Cauldron's lake to the way into Kedge Keep
const W = atlas.walk; const s = 'cauldron'; const e = atlas.exits.find((x) => x.a === s && x.b === 'kedge'); const G = [e.x, e.y, e.z];
await Q.air(G[0], G[2], 400, 1, 0, 3000); await Q.gather(G[0], G[2], 30);
const v = W.p.clone(); const off = atlas.W.zones[s].y; let L = -1e9; for (let y = G[1]; y < G[1] + 500; y += 10) { v.set(G[0], y, G[2]); const l = W.water(v); if (l > L) L = l; }
const out = { door: Q.local(s, G), surface: Math.round(L - off), gates: e.gates && e.gates.map((g) => ({ box: g.box && g.box.map(Math.round) })) };
if (L < -1e8) return out;
const from = [G[0] + 150, L - 4.6, G[2]];
await Q.stand(s, from, { world: true }); W.p.set(from[0], from[1], from[2]); W.v.set(0, 0, 0); await Q.frames(15); out.start = { ...Q.pos() };
const t = e.gates && e.gates[0] && e.gates[0].box ? [(e.gates[0].box[0] + e.gates[0].box[3]) / 2, (e.gates[0].box[1] + e.gates[0].box[4]) / 2, (e.gates[0].box[2] + e.gates[0].box[5]) / 2] : G;
let low = 1e9, near = 1e9; const m0 = atlas.mode + atlas.zoneIn;
for (let n = 0; n < 900; n++) { if (atlas.mode + atlas.zoneIn !== m0 || W.hold || atlas.busy) break; const dx = t[0] - W.p.x, dy = t[1] - (W.p.y + 4), dz = t[2] - W.p.z, h = Math.hypot(dx, dz); near = Math.min(near, Math.hypot(h, dy)); W.yaw = Math.atan2(-dx, -dz); const keys = []; if (h > 3) keys.push('KeyW'); if (dy < -4) keys.push('KeyQ'); else if (dy > 4) keys.push('Space'); W.pitch = 0; await Q.frames(1, keys); low = Math.min(low, W.p.y - off); }
await Q.idle(); out.end = Q.pos(); out.nearest = Math.round(near); out.lowest = Math.round(low); out.now = atlas.mode + ' ' + (atlas.zoneIn || '');
return out;
