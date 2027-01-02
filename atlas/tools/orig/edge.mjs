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
  qeynos2: [[2, -1599, 1]], // the end of Qeynos Hills comes down to it there (RAMP), and goes in under it for its last ten feet (LIP)
};
/** a hole in the ground, shut in by its own cliffs: nothing of the country round it may be seen over them (tools/eq/brim.mjs raises a rim there). The seam goes up to the back of the rim,
 *  and that of a neighbour, where it faces the hole, wears the same rock.  zone: { box: its square in its own feet, wall: the picture, ft: how large one is } */
export const CLIFFS = { cauldron: { box: [-776, -1288, 2408, 1896], wall: 'caulstone.bmp', ft: 89 } };
/** zones that end in under the lip of a neighbour: where that one has ground they lay no lid of turf over our land */
export const TAKEN = new Set(['qeytoqrg']);
export const beyond = (zone, off, x, z) => (EDGE[zone] || []).some(([k, at, side]) => ((k ? z - off[1] : x - off[0]) - at) * side < 0);
/** the bank that shuts the sea of a zone in. In the game nobody comes near it; here it stood in the open sea, a green wall fifty feet high.  zone: [its picture, where: feet from the middle of the zone] */
export const BANK = { erudnext: [/^dirt3und\./, (x, z) => x > 1115 && z > 1087 || x > 2690 || x > 270 && z < -830 || x > 95 && z < -1190],
  erudsxing: [/./, (x, z) => x < -4865 || x > 2885 || z < -2855 || z > 4810] /* its bed comes up to the surface there */ };
/** the sea of a zone that has another colour than the open sea it lies in: towards its edges one goes over into the other.
 *  zone: { edges: [axis, feet, which side it lies on], wide: how many feet, sea: the zone of the open sea, u and v: how its picture lies there ([axis, feet where it is 0, feet of one]) } */
const OPEN = { sea: 'erudsxing', u: [2, 4838.2, 161.4], v: [0, 2889.9, -162] };
export const BLEND = { erudnext: { edges: [[0, 2699, -1], [2, -1399, 1], [2, 1208, -1]], wide: 700, ...OPEN }, qeynos: { edges: [[0, -1176, 1], [2, -602, 1], [2, 798, -1]], wide: 520, ...OPEN } };
/** the faces [{ v: [corner, corner, corner], … }], each corner [x y z in the world, u, v, a mark that cannot be mixed], cut along the lines of the zone */
export function trim(zone, off, F) { for (const [k, at, side] of EDGE[zone] || []) { const line = at + off[k ? 1 : 0], out = []; for (const f of F) { const d = f.v.map((p) => (p[k] - line) * side); if (d.every((e) => e >= 0)) { out.push(f); continue; } if (d.every((e) => e <= 0)) continue;
  const ring = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, a = f.v[i], b = f.v[j]; if (d[i] >= 0) ring.push(a); if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]), c = a.map((p, n) => n < 5 ? p + (b[n] - p) * t : t < .5 ? p : b[n]); c[k] = line; ring.push(c); } }
  for (let i = 1; i + 1 < ring.length; i++) { const v = [ring[0], ring[i], ring[i + 1]]; out.push({ ...f, v }); } } F = out; } return F; }
