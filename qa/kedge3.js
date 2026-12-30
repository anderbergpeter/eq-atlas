// land and floor along the last stretch to the Kedge door, and pictures' aim
const W = atlas.walk; const s = 'cauldron', o = atlas.W.zones[s]; const out = [];
for (const dx of [-40, 0, 40]) { let row = 'x ' + (1013 + dx) + ':'; for (let z = 1079; z <= 1279; z += 10) { const X = 1013 + dx + o.off[0], Z = z + o.off[1]; await Q.gather(X, Z, 12); const l = atlas.land(X, Z) - o.y; const f = W.floor(X, Z, o.y - 290) - o.y; row += ' ' + z + ':' + Math.round(l) + (f > -1e7 ? '/f' + Math.round(f) : ''); } out.push(row); }
return out.join('\n');
