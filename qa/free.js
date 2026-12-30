// stand at the sign of A to B and see how far one gets in 16 directions; then look toward B
const W = atlas.walk, a = atlas; const [A, B] = ARG; const e = a.exits.find((x) => x.a === A && x.b === B), f = a.exits.filter((x) => x.a === B && x.b === A)[0];
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; const p0 = W.p.clone(); const d = [];
for (let k = 0; k < 16; k++) { W.p.copy(p0); W.v.set(0, 0, 0); W.safe = p0.clone(); W.yaw = k * Math.PI / 8; let far = 0; for (let n = 0; n < 90; n++) { await Q.frames(1, ['KeyW', ...(n % 25 < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); } d.push(Math.round(far)); }
W.p.copy(p0); W.v.set(0, 0, 0); W.safe = p0.clone(); W.yaw = Math.atan2(-(f.x - p0.x), -(f.z - p0.z)); W.pitch = .1; await Q.frames(10); W._look(0); await Q.draw(2000); W._gate = g;
return `${A}>${B} from ${Q.local(A, [p0.x, p0.y, p0.z]).map(Math.round)} under land ${Math.round(W.land(p0.x, p0.z, p0.y) - p0.y)}: ${d.join(' ')}`;
