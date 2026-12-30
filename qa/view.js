// look along the passage from one's own zone the way a player sees it there (dungeon mode if the zone is one)
const W = atlas.walk, a = atlas; const [A, B] = ARG; const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json(); const c = cams.find((x) => x.key === A + '-' + B);
const y = c.eye[1] - (c.len > 0 ? 9 : 6) + .6; if (a.W.zones[A].kind === 'under') { await a.enter(A, null, async () => {}); for (let i = 0; i < 200 && a.busy; i++) await new Promise((r) => setTimeout(r, 100)); }
const s = Q.world(A, [c.eye[0], y, c.eye[2]]), t = Q.world(A, c.line); await Q.stand(A, s, { world: true, wait: 2500 }); const g0 = W._gate; W._gate = () => {};
W.p.set(s[0], s[1], s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(60); W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); W.pitch = 0; await Q.frames(5); W._look(0); await Q.draw(2500);
return `${A}>${B} mode ${a.mode} zone ${a.zoneIn} at ${Q.local(A, [W.p.x, W.p.y, W.p.z]).map(Math.round)}`;
