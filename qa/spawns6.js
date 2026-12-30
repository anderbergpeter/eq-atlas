// surface spawns whose ground lies below height 0, where the label is still put at 0
const a = atlas, l = a.labels.items.filter((i) => i.spawn && i.world && i.y == null), by = {}; let n = 0;
for (const i of l) { const g = a.terrain.height(i.x, i.z); if (g < -30 && i.low == null) { n++; const z = a.zoneAt(i.x, i.z); (by[z] ||= [0, 0])[0]++; by[z][1] = Math.min(by[z][1], Math.round(g)); } }
return { surface: l.length, floating: n, zones: by };
