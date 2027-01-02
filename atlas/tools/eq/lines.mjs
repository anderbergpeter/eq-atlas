// Where one leaves a zone in the game: the client marks the very room one steps into (gates.mjs reads it). For Live, whose way ends there and not at the name on the map.
//   node tools/eq/lines.mjs        writes data/lines.json: { zone: [[x0, y0, z0, x1, y1, z1], …] } in the zone's own feet (east, up, south)
import fs from 'node:fs'; import path from 'node:path'; import { lines } from './gates.mjs';
const ROOT = path.join(import.meta.dirname, '../..'), W = JSON.parse(fs.readFileSync(path.join(ROOT, 'open/world.json'))).zones, out = {};
for (const s of Object.keys(W).sort()) { const l = lines(s).filter((e) => /DRNTP/.test(e.n) && e.b.every((v) => Math.abs(v) < 19000)).map((e) => e.b.map(Math.round)); if (l.length) out[s] = l; }
fs.writeFileSync(path.join(ROOT, 'data/lines.json'), '{\n' + Object.entries(out).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(Object.keys(out).length, 'zones', Object.values(out).flat().length, 'lines');
