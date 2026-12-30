// how many of the named stand in the open world below the land, where the first touch lifts the camera up to the land
const a = atlas, L = a.mobs.list, by = {}; let open = 0, under = 0;
for (const e of L) { if (!e.open) continue; open++; if (e.at.y < a.terrain.height(e.at.x, e.at.z) - 6) { under++; by[e.zone] = (by[e.zone] || 0) + 1; } }
return { all: L.length, inOpenZones: open, belowTheLand: under, zones: Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 10) };
