// come into Chardok from Burning Wood the game's way, then walk back out
const W = atlas.walk, a = atlas; const out = []; const L = (z) => Q.local(z, [W.p.x, W.p.y, W.p.z]).map(Math.round).join(',');
const e = a.exits.find((x) => x.a === 'burningwood' && x.b === 'chardok'); const box = e.gates.find((g) => g.box).box;
await Q.stand('burningwood', [(box[0] + box[3]) / 2, box[1], (box[2] + box[5]) / 2], { world: true, wait: 2500 }); W.from = null;
W.rung = null; W.p.set((box[0] + box[3]) / 2, W.floor((box[0] + box[3]) / 2, (box[2] + box[5]) / 2, box[1] + 14) + .5, (box[2] + box[5]) / 2); W.v.set(0, 0, 0); W.safe = W.p.clone();
for (let n = 0; n < 40 && !W.hold && !a.busy; n++) await Q.frames(1); for (let i = 0; i < 100 && (W.hold || a.busy); i++) await new Promise((r) => setTimeout(r, 100)); await Q.frames(30);
out.push(`arrived in ${a.zoneIn} (${a.mode}) at ${L('chardok')}; the game's corridor to Burning Wood is at y 100, x -860, z -220..-140`);
const goal = Q.world('chardok', [-860, 100, -180]);
const r = await Q.plan(goal, { D: 6, max: 90000, tol: 12, ytol: 12, drop: 14 }); const end = r.path[r.path.length - 1];
out.push(`path back: ok=${r.ok} points=${r.path.length} ends ${Q.local('chardok', end).map(Math.round)}`);
W.yaw = Math.atan2(-(goal[0] - W.p.x), -(goal[2] - W.p.z)); await Q.draw(1500); return out.join('\n');
