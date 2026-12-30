// floors over the land under the ledge: columns x, rows z (local); number = floor height (local), '.' none
const W = atlas.walk; await Q.stand('greatdivide', [-3000, -47, 6774]); const Y = atlas.W.zones.greatdivide.y; const rows = [];
const xs = [-3010, -3040, -3070, -3090, -3110, -3130, -3150, -3170, -3200, -3230];
for (const z of [6750, 6760, 6766, 6770, 6774, 6778, 6782, 6790, 6800]) { const l = []; for (const x of xs) { const w = Q.world('greatdivide', [x, 0, z]); await Q.gather(w[0], w[2], 4); const f = W.floor(w[0], w[2], Y - 30); const h = atlas.land(w[0], w[2]) - Y; l.push((f < -1e8 ? '.' : Math.round(f - Y)) + '/' + Math.round(h)); } rows.push(z + ' ' + l.join('  ')); }
return 'x ' + xs.join(' ') + '\n' + rows.join('\n');
