// plan the way down from A's sign to B's, then walk it back up with the real walking code; say where it stops
const W = atlas.walk, a = atlas; const [A, B] = ARG; const e = a.exits.find((x) => x.a === A && x.b === B), f = a.exits.find((x) => x.a === B && x.b === A);
await Q.stand(A, [e.x, e.y, e.z], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; await Q.frames(150);
const down = await Q.plan([f.x, f.y, f.z], { D: 8, max: 90000, tol: 20, ytol: 40, drop: 14 });
const p = down.path; const drops = []; for (let i = 1; i < p.length; i++) { const d = p[i - 1][1] - p[i][1]; if (d > 6.3) drops.push([i, Math.round(d)]); }
const back = p.slice().reverse(); await Q.stand(B, back[0], { world: true, wait: 2500 }); await Q.frames(100);
const r = await Q.follow(back, { frames: 9000 }); const here = [W.p.x, W.p.y, W.p.z]; W._gate = g;
let k = 0, bd = 1e9; back.forEach((q, i) => { const d = Math.hypot(q[0] - here[0], q[2] - here[2]) + Math.abs(q[1] - here[1]); if (d < bd) { bd = d; k = i; } });
const L = (q) => q && Q.local(B, q).map(Math.round);
W.yaw = Math.atan2(-((back[k + 1] || back[k])[0] - here[0]), -((back[k + 1] || back[k])[2] - here[2])); W.pitch = .15; await Q.frames(5); await Q.draw(2000);
return `down ${A}>${B}: ok=${down.ok} points ${p.length} from y ${Math.round(p[0][1])} to ${Math.round(p[p.length - 1][1])}, steps down over 6.3: ${JSON.stringify(drops.slice(0, 8))}\nback up: ${r.r} at point ${k} of ${back.length}, local(${B}) ${L(here)}, next ${L(back[k + 1])} ${L(back[k + 2])}`;
