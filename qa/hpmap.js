// floor reached from the line, near it: a little map (X = the line, digits = height/10, . = not reached)
const W = atlas.walk; const s = Q.world('highpass', [-105, 1, -845]); await Q.stand('highpass', s, { world: true, wait: 2500 }); const g0 = W._gate; W._gate = () => {};
W.p.set(s[0], s[1], s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; await Q.frames(60);
await Q.plan([s[0] - 4000, null, s[2] - 2000], { D: 7, max: 9000, drop: 14 }); W._gate = g0;
const R = Q.reached.map((p) => Q.local('highpass', [p[0], p[2], p[1]])); const rows = [];
for (let z = -740; z >= -1060; z -= 10) { let row = String(z).padStart(5) + ' '; for (let x = -420; x <= -30; x += 7) { if (Math.abs(x + 105) < 4 && Math.abs(z + 845) < 6) { row += 'X'; continue; } const c = R.filter((p) => Math.abs(p[0] - x) < 4.5 && Math.abs(p[2] - z) < 6); if (!c.length) { row += '.'; continue; } const y = Math.min(...c.map((p) => p[1])); row += y < -5 ? '-' : y < 10 ? '0' : String(Math.min(9, Math.round(y / 10))); } rows.push(row); }
return 'x -420..-30 (7 per column)\n' + rows.join('\n');
