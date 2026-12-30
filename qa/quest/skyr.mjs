// which of the game's special regions lie in Skyshrine, and what is in the two shafts of the tunnel
import { openS3D, parseWLD } from '../../atlas/tools/eq/s3d.mjs';
const a = openS3D('C:/Program Files (x86)/Sony/EverQuest/skyshrine.s3d'), b = a.get('skyshrine.wld'), w = parseWLD(b), F = w.frags;
const KEY = [0x95, 0x3a, 0xc5, 0x2a, 0x95, 0x7a, 0x95, 0x6a];
const types = [];
for (const f of F) { if (f?.type !== 0x29) continue; let o = f.o + 4; const n = b.readUInt32LE(o); o += 4; const r = []; for (let i = 0; i < n; i++, o += 4) r.push(b.readUInt32LE(o)); const l = b.readUInt32LE(o); o += 4; const s = Buffer.from(b.subarray(o, o + l)); for (let i = 0; i < l; i++) s[i] ^= KEY[i & 7]; types.push({ name: f.name, str: s.toString('latin1').replace(/\0.*$/s, ''), regions: new Set(r) }); }
console.log('region kinds:', types.map((t) => t.name + ' "' + t.str + '" x' + t.regions.size).join(' | '));
const t = F.find((f) => f?.type === 0x21);
const at = (x, y, z) => { const X = -z, Y = -x, Z = y; let i = 0; for (;;) { const o = t.o + 4 + i * 28; const reg = b.readInt32LE(o + 16), l = b.readInt32LE(o + 20), r = b.readInt32LE(o + 24); if (!l && !r) return reg - 1; const next = b.readFloatLE(o) * X + b.readFloatLE(o + 4) * Y + b.readFloatLE(o + 8) * Z + b.readFloatLE(o + 12) > 0 ? l : r; if (!next) return -1; i = next - 1; } };
for (const [x, z] of [[248, -532], [392, -517], [328, -532], [233, -460]]) console.log('column', x, z, [-12, -5, 0, 5, 8, 12].map((y) => y + ':' + (types.filter((k) => k.regions.has(at(x, y, z))).map((k) => k.str || k.name).join('+') || '-')).join(' '));
