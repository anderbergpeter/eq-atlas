import fs from 'node:fs'; import { openS3D, parseWLD } from '../../atlas/tools/eq/s3d.mjs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/'; const out = {};
for (const f of fs.readdirSync(EQ).filter((f) => /_chr\d?\.s3d$/i.test(f))) {
  try { const a = openS3D(EQ + f); for (const w of a.names.filter((n) => n.endsWith('.wld'))) { const W = parseWLD(a.get(w)); const act = W.actors(); for (const [n, parts] of act) (out[n] ??= []).push(f + (parts.length ? '' : ' (empty)')); } } catch (e) { console.log(f, e.message.slice(0, 80)); }
}
fs.writeFileSync('qa/models/codes.json', JSON.stringify(out)); console.log(Object.keys(out).length, Object.keys(out).sort().join(' '));
