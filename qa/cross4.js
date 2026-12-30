// walk a passage as the game lays it: from its corridor inside A, over both zone lines, to its corridor inside B
const W = atlas.walk, a = atlas; const [A, B] = ARG; const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json();
const c = cams.find((x) => x.key === A + '-' + B), d = cams.find((x) => x.key === B + '-' + A); if (!c || !d) return `${A}>${B}: no camera`;
const feet = (z, v) => Q.world(z, [v.eye[0], v.eye[1] - (v.len > 0 ? 9 : 6) + .6, v.eye[2]]);
const s = feet(A, c), legs = [Q.world(A, c.at), Q.world(B, d.at), feet(B, d)];
await Q.stand(A, s, { world: true, wait: 2500 }); W.from = null; W.rung = null; W.p.set(s[0], s[1], s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(90);
const L = (z, p) => Q.local(z, p).map(Math.round); const out = [`${A}>${B}: start ${L(A, [W.p.x, W.p.y, W.p.z])} fell ${Math.round(s[1] - W.p.y)}`];
const names = ['line of ' + A, 'line of ' + B, 'inside ' + B];
for (let i = 0; i < 3; i++) {
  const g = legs[i]; if (i === 1 && Math.hypot(g[0] - W.p.x, g[2] - W.p.z) < 12) continue;
  const r = await Q.go(g, { D: 6, max: 60000, tries: 3, tol: 10, ytol: 30, drop: 14 }); const left = Math.hypot(W.p.x - g[0], W.p.z - g[2]);
  out.push(`\n  to ${names[i]} ${L(A, g)}: left ${Math.round(left)} at ${L(A, [W.p.x, W.p.y, W.p.z])}`); const f = 'qa-leg' + i; (window.__legs ||= []).push(f); if (a.mode !== 'world') { out.push('zone now ' + a.zoneIn); break; }
}
const end = legs[2], miss = Math.hypot(W.p.x - end[0], W.p.z - end[2]);
W._look(0); await Q.draw(1500);
return out.join(', ') + ` => ${miss < 25 || a.mode !== 'world' ? 'OK' : 'STOPPED at ' + A + ' ' + L(A, [W.p.x, W.p.y, W.p.z]) + ' / ' + B + ' ' + L(B, [W.p.x, W.p.y, W.p.z])}`;
