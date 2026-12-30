// from the line of A to B, walk to another exit's sign deep in A and deep in B
const W = atlas.walk, a = atlas; const [A, B, A2, B2] = ARG; const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json();
const c = cams.find((x) => x.key === A + '-' + B); const g = Q.world(A, c.at); const out = [];
for (const [z, to] of [[A, A2], [B, B2]]) {
  const e = a.exits.find((x) => x.a === z && x.b === to);
  await Q.stand(A, g, { world: true, wait: 2500 }); const g0 = W._gate; W._gate = () => {}; W.p.set(g[0], g[1] + 2, g[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(90);
  const start = Math.hypot(e.x - W.p.x, e.z - W.p.z); let prev = 1e9;
  for (let i = 0; i < 4; i++) { await Q.go([e.x, e.y, e.z], { D: 8, max: 90000, tries: 3, tol: 25, ytol: 60, drop: 14 }); const d = Math.hypot(W.p.x - e.x, W.p.z - e.z); if (d < 60 || d > prev - 30) break; prev = d; }
  out.push(`to ${z}>${to} (${Math.round(start)} away): left ${Math.round(Math.hypot(W.p.x - e.x, W.p.z - e.z))} at ${Q.local(z, [W.p.x, W.p.y, W.p.z]).map(Math.round)}`); W._gate = g0;
}
return `${A}|${B}: ` + out.join('; ');
