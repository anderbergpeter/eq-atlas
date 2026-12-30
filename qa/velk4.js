// the way out from the door to the eastern pass, then the same way back
const W = atlas.walk; await Q.stand('greatdivide', [-3300, -40, 6774]); W.from = atlas.exits.find((e) => e.a === 'greatdivide' && e.b === 'velketor');
const goal = Q.world('greatdivide', [-2000, -250, 6500]);
const p = await Q.plan(goal, { D: 10, max: 90000, tol: 30, ytol: 80, drop: 12 });
const L = p.path.map((q) => Q.local('greatdivide', q));
const out = { ok: p.ok, short: p.short, path: L.filter((q, i) => i % 5 === 0).slice(0, 40).map((q) => q.map(Math.round).join(',')).join(' | ') };
if (p.path.length > 3) { const back = p.path.slice().reverse(); const e = back[0]; await Q.stand('greatdivide', Q.local('greatdivide', e)); back.push(Q.world('greatdivide', [-3310, -40, 6800])); const f = await Q.follow(back); out.back = f.r + ' ' + (atlas.zoneIn || atlas.mode) + ' ' + Q.pos().local + ' ' + JSON.stringify((f.ev || []).slice(0, 3)).slice(0, 300); }
return out;
