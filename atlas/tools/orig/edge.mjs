// Where the ground of two zones of the original look overlaps. Each zone of the game goes on for some hundred feet behind its own line, and ends there in the air: laid side by side the end
// of one stands as an upright wall on the ground of the other (steps.mjs finds them). Each gives up what lies beyond the line on which the two are equally high. Mostly better than a RAMP
// (tools/eq/structs.mjs), which is for zones that do not overlap. ground.mjs cuts the faces along the line, trees.mjs leaves out what stands beyond it.
//   zone: [axis (0 x, 2 z), feet from the middle of the zone, which side stays (-1 lower, 1 higher)]
export const EDGE = {
  northkarana: [[0, -3682, 1] /* West Karana */, [0, 3118, -1] /* East Karana, in the middle of the river */, [2, 5414, -1] /* South Karana */],
  qey2hh1: [[0, 16374, -1]], eastkarana: [[0, -1250, 1]],
  ecommons: [[0, -4972, 1]], // West Commonlands has the same hills, and no gap in them
  eastwastes: [[0, -7030, 1]], // its copy of the tunnel to Kael Drakkel went on for 300 ft inside the real one
  oasis: [[2, 2352, -1]], // South Ro goes on under it
};
export const beyond = (zone, off, x, z) => (EDGE[zone] || []).some(([k, at, side]) => ((k ? z - off[1] : x - off[0]) - at) * side < 0);
/** the faces [{ v: [corner, corner, corner], … }], each corner [x y z in the world, u, v, a mark that cannot be mixed], cut along the lines of the zone */
export function trim(zone, off, F) { for (const [k, at, side] of EDGE[zone] || []) { const line = at + off[k ? 1 : 0], out = []; for (const f of F) { const d = f.v.map((p) => (p[k] - line) * side); if (d.every((e) => e >= 0)) { out.push(f); continue; } if (d.every((e) => e <= 0)) continue;
  const ring = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, a = f.v[i], b = f.v[j]; if (d[i] >= 0) ring.push(a); if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]), c = a.map((p, n) => n < 5 ? p + (b[n] - p) * t : t < .5 ? p : b[n]); c[k] = line; ring.push(c); } }
  for (let i = 1; i + 1 < ring.length; i++) { const v = [ring[0], ring[i], ring[i + 1]]; out.push({ ...f, v }); } } F = out; } return F; }
