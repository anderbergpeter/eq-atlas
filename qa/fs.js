const out = { start: await Q.stand('iceclad', [-2841, 100.7, -1707]) };
const W = atlas.walk;
out.exit = atlas.exits.filter((e) => e.a === 'iceclad' && e.b === 'frozenshadow').map((e) => ({ x: e.x, y: e.y, z: e.z, gates: e.gates }));
await Q.gather(W.p.x, W.p.z, 30);
out.floorHere = W.floor(W.p.x, W.p.z, W.p.y + 3); out.landHere = atlas.land(W.p.x, W.p.z); out.from = W.from && W.from.b;
const t = [3715, 26267];
const log = [];
for (let n = 0; n < 60; n++) { if (W.hold || atlas.busy) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[1] - W.p.z)); await Q.frames(1, ['KeyW']); if (n % 4 === 0) log.push([Q.pos().local.join(','), W.ground ? 'g' : 'air', Math.round(atlas.land(W.p.x, W.p.z))].join(' ')); }
out.log = log; return out;
