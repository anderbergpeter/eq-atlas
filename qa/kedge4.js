// plan of the chamber at the Kedge door: F = a built floor near -334, r = rock (land above), . = open water, : = land above but cut through (no wall)
const W = atlas.walk; const s = 'cauldron', o = atlas.W.zones[s]; const rows = [];
await Q.stand(s, [953, -12, 1179]);
for (let z = 1059; z <= 1299; z += 12) { let row = String(z).padStart(5) + ' '; for (let x = 917; x <= 1109; x += 8) { const X = x + o.off[0], Z = z + o.off[1]; await Q.gather(X, Z, 8); const f = W.floor(X, Z, o.y - 300) - o.y, l = atlas.land(X, Z) - o.y, emp = W.empty(X, Z, o.y - 310); row += f > -345 && f < -300 ? 'F' : l < -1e7 ? ':' : l > -310 ? 'r' : '.'; } rows.push(row); }
return 'x 917..1109 step 8\n' + rows.join('\n');
