// flood from a spot and see how near other spots are: @zone @x,y,z @D @name:x,y,z ...
const [s, from, D, ...goals] = ARG; const p = from.split(',').map(Number); await Q.stand(s, p); const W = atlas.walk;
const r = await Q.plan([W.p.x + 1e6, null, W.p.z + 1e6], { D: +D, max: 60000, drop: 25, greed: 0.000001 });
const L = Q.reached.map((q) => Q.local(s, [q[0], q[2], q[1]].length ? [q[0], q[2], q[1]] : q));
const bb = [0, 1, 2].map((i) => [Math.round(Math.min(...L.map((q) => q[i]))), Math.round(Math.max(...L.map((q) => q[i])))]);
const near = goals.map((g) => { const [n, c] = g.split(':'); const [x, y, z] = c.split(',').map(Number); let m = 1e9, at = null; for (const q of L) { const d = Math.hypot(q[0] - x, q[2] - z); if (d < m) { m = d; at = q; } } return n + ': nearest ' + Math.round(m) + ' at ' + at.map(Math.round).join(','); });
return { nodes: r.count, x: bb[0].join('..'), y: bb[1].join('..'), z: bb[2].join('..'), near };
