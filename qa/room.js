// walk in from the city's own entrance to the room: does one arrive on its floor, or on the land over it?
const W = atlas.walk, a = atlas; const [z, other] = ARG; const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json(); const best = await (await fetch('/qa/cities.json?v=' + Date.now())).json();
const c = cams.find((x) => x.key === z + '-' + other), s = Q.world(z, c.at), t = Q.world(z, best[z].o.map((v, i) => i === 1 ? v - 5.3 : v));
await Q.stand(z, s, { world: true, wait: 2500 }); const g0 = W._gate; W._gate = () => {}; W.p.set(s[0], s[1] + 1, s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(90);
let prev = 1e9; for (let i = 0; i < 4; i++) { await Q.go(t, { D: 6, max: 90000, tries: 3, tol: 10, ytol: 12, drop: 14 }); const d = Math.hypot(W.p.x - t[0], W.p.z - t[2]); if (d < 15 || d > prev - 20) break; prev = d; }
W._gate = g0; return `${z}: room floor ${Q.local(z, t).map(Math.round)}, walked from ${Q.local(z, s).map(Math.round)}: ended ${Q.local(z, [W.p.x, W.p.y, W.p.z]).map(Math.round)}, ${Math.round(Math.hypot(W.p.x - t[0], W.p.z - t[2]))} off sideways, ${Math.round(W.p.y - t[1])} above the floor`;
