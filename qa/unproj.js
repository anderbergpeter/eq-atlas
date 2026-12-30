// pixel (of the last picture) to zone-local point on the plane y = ARG[1] (local). @zone @y @px,py ...
const a = window.atlas, [s, y, ...px] = ARG, c = a.cam; c.updateMatrixWorld();
const Y = +y + a.W.zones[s].y;
return JSON.stringify(px.map((p) => { const [u, v] = p.split(',').map(Number); const P = a.walk.p.clone().set(u / innerWidth * 2 - 1, 1 - v / innerHeight * 2, .5).unproject(c), d = P.sub(c.position), t = (Y - c.position.y) / d.y; const w = [c.position.x + d.x * t, Y, c.position.z + d.z * t]; return [p, Q.local(s, w).map(Math.round).join(' ')]; }));
