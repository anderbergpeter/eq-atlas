// V from a low free flight between the houses of a town: where does one land, and can one move?
window.__vland = async (zone, n = 12, seed = 1) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)); let k = seed * 9973 + [...zone].reduce((a, c) => a + c.charCodeAt(0), 0); const rnd = () => ((k = (k * 48271) % 2147483647) / 2147483647);
  const I = A.structs.I[zone], o = A.W.zones[zone]; if (!I) return JSON.stringify({ zone, none: 1 }); A.walk.stop(); A.rig.setFree(false); A.ground(); A.rig.fly((I.min[0] + I.max[0]) / 2, (I.min[2] + I.max[2]) / 2, 700, { dur: 0 }); await s(7000);
  const bad = []; let landed = 0, refused = 0, onLand = 0;
  for (let i = 0; i < n; i++) { const x = I.min[0] + (I.max[0] - I.min[0]) * (.15 + .7 * rnd()), z = I.min[2] + (I.max[2] - I.min[2]) * (.15 + .7 * rnd()); const y = Math.max(0, A.land(x, z)) + 6 + 34 * rnd(), yaw = rnd() * 6.28;
    A.walk.stop(); await Q.idle(); await Q.cam([x, y, z], [x + Math.sin(yaw) * 20, y - 3, z + Math.cos(yaw) * 20], 1200);
    A.ui.bW.click(); for (let t = 0; t < 150 && !(W.on && A.rig.foot && !W.glide && !W.hold); t++) await s(100); if (!W.on || !A.rig.foot) { refused++; continue; } await s(300); landed++;
    for (let t = 0; t < 400 && !W.gather(W.p.x, W.p.z, 60); t++) await s(10); await Q.frames(20); const p = W.p.clone(); const soil = W.floor(p.x, p.z, p.y + 1) < p.y - 1; if (soil) onLand++;
    let above = null; if (soil) for (let j = 0, q = 0; j < W.n; j++, q += 12) { if (W.K[j] || Math.abs(W.T[q + 10]) < .75) continue; const h = W._y(q, p.x, p.z); if (h > p.y + 1.2 && h < p.y + 80 && (above === null || h - p.y < above)) above = +(h - p.y).toFixed(1); }
    const roof = W.over(p.x, p.z, p.y + 1)[0]; const G = W._gate; W._gate = () => {}; let free = 0; const reach = [];
    for (let d = 0; d < 8; d++) { W.p.copy(p); W.v.set(0, 0, 0); W.safe = p.clone(); W.ground = true; W.yaw = d * Math.PI / 4; await Q.frames(40, ['KeyW']); const m = Math.hypot(W.p.x - p.x, W.p.z - p.z); reach.push(Math.round(m)); if (m > 12) free++; }
    W._gate = G; W.p.copy(p); W.v.set(0, 0, 0);
    if (free === 0 || above !== null) bad.push({ i, local: [Math.round(p.x - o.off[0]), +(p.y - o.y).toFixed(1), Math.round(p.z - o.off[1])], from: [Math.round(x - o.off[0]), Math.round(y - o.y), Math.round(z - o.off[1])], free, reach: Math.max(...reach), above, soil, roof: roof > 1e8 ? null : Math.round(roof - p.y) }); }
  A.walk.stop(); return JSON.stringify({ zone, landed, refused, onLand, flagged: bad }); };
