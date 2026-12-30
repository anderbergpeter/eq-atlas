// air view over a zone: @zone @tilt @yaw @k (distance as part of the zone's size)
const [s, tilt, yaw, k] = ARG; const w = atlas.W.zones[s], b = atlas.Z[s].bounds; const cx = w.off[0] + (b[0] + b[3]) / 2, cz = w.off[1] + (b[1] + b[4]) / 2, ext = Math.max(b[3] - b[0], b[4] - b[1]);
await Q.air(cx, cz, ext * (+k || 1.05), +tilt || .75, +yaw || 0, 8000); return [s, Math.round(cx), Math.round(cz), Math.round(ext)].join(' ');
