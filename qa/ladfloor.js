// what floors are there about the top of a ladder: @zone @index ...  heights relative to the top, on rings about it
const W = atlas.walk; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const out = [];
for (const spec of ARG) { const [s, is] = spec.split(':'); const o = atlas.W.zones[s];
  for (const i of is.split(',').map(Number)) { const l = all[s][i]; const A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
    await Q.stand(s, [l[0] + 6, l[1], l[2]]); await Q.gather(B[0], B[2], 30); const c = {};
    for (const R of [2, 4, 6, 9]) for (let k = 0; k < 8; k++) { const th = k * Math.PI / 4, x = B[0] + Math.cos(th) * R, z = B[2] + Math.sin(th) * R; let top = B[1] + 14; for (let n = 0; n < 3; n++) { const f = W.floor(x, z, top); if (f < B[1] - 20) break; const h = Math.round(f - B[1]); c[h] = (c[h] || 0) + 1; top = f - 1; } }
    out.push(s + ' ' + i + ' (height ' + Math.round(B[1] - A[1]) + '): floors at the top ' + (Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([h, n]) => h + 'x' + n).join(' ') || 'none within 20 below')); } }
return out.join('\n');
