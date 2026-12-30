// originals from the local client, rest pose, for comparing only (never committed or published)
import fs from 'node:fs'; import { openS3D, parseWLD } from '../../atlas/tools/eq/s3d.mjs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/', codes = JSON.parse(fs.readFileSync('codes.json')); fs.mkdirSync('orig', { recursive: true });
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(codes);
const byFile = new Map(); for (const c of want) { const fl = (codes[c] || []).map((f) => f.replace(' (empty)', '')); const f = fl.find((x) => /^global/.test(x)) || fl[0]; if (f) (byFile.get(f) || byFile.set(f, []).get(f)).push(c); }
let n = 0; const bad = [];
for (const [file, list] of byFile) {
  const a = openS3D(EQ + file); let Ws = []; try { Ws = a.names.filter((x) => x.endsWith('.wld')).map((x) => parseWLD(a.get(x))); } catch (e) { bad.push(file); continue; }
  for (const code of list) try {
    for (const W of Ws) {
      const { frags, ref, meshes } = W, b = null;
      const act = frags.find((f) => f?.type === 0x14 && f.name.toLowerCase() === code + '_actordef'); if (!act) continue;
      const buf = a.get(a.names.filter((x) => x.endsWith('.wld'))[Ws.indexOf(W)]);
      let sk = null; { const fl = buf.readUInt32LE(act.o), n1 = buf.readUInt32LE(act.o + 8), n2 = buf.readUInt32LE(act.o + 12); let o = act.o + 20; if (fl & 1) o += 4; if (fl & 2) o += 4; for (let k = 0; k < n1; k++) o += 4 + buf.readUInt32LE(o) * 8; for (let k = 0; k < n2; k++, o += 4) { const r = ref(buf.readInt32LE(o)); if (r?.type === 0x11) sk = ref(buf.readInt32LE(r.o)); } } if (!sk) continue;
      const i32 = (o) => buf.readInt32LE(o), u32 = (o) => buf.readUInt32LE(o), i16 = (o) => buf.readInt16LE(o);
      const flags = u32(sk.o), nb = u32(sk.o + 4); let o = sk.o + 12; if (flags & 1) o += 12; if (flags & 2) o += 4;
      const bones = []; for (let k = 0; k < nb; k++) { const track = ref(i32(o + 8)), m = ref(i32(o + 12)), c = u32(o + 16); o += 20; const kids = []; for (let z = 0; z < c; z++, o += 4) kids.push(i32(o)); bones.push({ track, m, kids }); }
      const listed = []; if (flags & 0x200) { const c = u32(o); o += 4; for (let k = 0; k < c; k++, o += 4) { const r = ref(i32(o)); if (r?.type === 0x2d) listed.push(ref(i32(r.o))); } }
      const turn = ([x, y, z, w], [p, q, r]) => { const tx = 2 * (y * r - z * q), ty = 2 * (z * p - x * r), tz = 2 * (x * q - y * p); return [p + w * tx + y * tz - z * ty, q + w * ty + z * tx - x * tz, r + w * tz + x * ty - y * tx]; };
      const mul = ([a, b, c, d], [e, f, g, h]) => [d * e + a * h + b * g - c * f, d * f - a * g + b * h + c * e, d * g + a * f - b * e + c * h, d * h - a * e - b * f - c * g], at = [];
      const walk = (k, q, t) => { const d = bones[k].track?.type === 0x13 ? ref(i32(bones[k].track.o)) : null; if (d?.type === 0x12) { const e = d.o + 8, r = [i16(e + 2), i16(e + 4), i16(e + 6), i16(e)], l = Math.hypot(...r), sw = i16(e + 14) || 256, m = turn(q, [i16(e + 8) / sw, i16(e + 10) / sw, i16(e + 12) / sw]); t = t.map((v, i) => v + m[i]); if (l) q = mul(q, r.map((v) => v / l)); } at[k] = [q, t]; for (const c of bones[k].kids) walk(c, q, t); }; walk(0, [0, 0, 0, 1], [0, 0, 0]);
      const all = meshes(), byName = new Map(all.map((m) => [m.name, m])), use = new Map();
      for (const f of listed) if (f?.type === 0x36) use.set(f.name, { m: byName.get(f.name) });
      bones.forEach((bn, k) => { if (bn.m?.type === 0x2d) { const mm = ref(i32(bn.m.o)); if (mm?.type === 0x36) use.set(mm.name + '@' + k, { m: byName.get(mm.name), bone: k }); } });
      for (const s of ['', 'HE00']) { const nm = code.toUpperCase() + s + '_DMSPRITEDEF'; if (byName.has(nm) && !use.has(nm)) use.set(nm, { m: byName.get(nm) }); }
      const parts = [], tex = {};
      for (const { m, bone } of use.values()) {
        const P = Float32Array.from(m.pos);
        for (let i = 0; i < P.length / 3; i++) { const k = bone ?? m.bone?.[i]; if (k === undefined || !at[k]) continue; const [q, t] = at[k], v = turn(q, [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); for (let j = 0; j < 3; j++) P[i * 3 + j] = v[j] + t[j]; }
        const groups = {}; for (let t = 0; t < m.pmat.length; t++) { const mat = m.mats[m.pmat[t]]; if (!mat || mat.invisible) continue; (groups[mat.tex] ??= []).push(m.idx[t * 3], m.idx[t * 3 + 1], m.idx[t * 3 + 2]); }
        for (const [tx, idx] of Object.entries(groups)) { if (!(tx in tex)) { const d = a.get(tx); tex[tx] = d ? { dds: d.toString('latin1', 0, 3) === 'DDS', b: d.toString('base64') } : null; }
          const pos = [], uv = []; for (const i of idx) { pos.push(+P[i * 3 + 1].toFixed(3), +P[i * 3 + 2].toFixed(3), +P[i * 3].toFixed(3)); uv.push(+m.uv[i * 2].toFixed(4), +m.uv[i * 2 + 1].toFixed(4)); } parts.push({ tex: tx, pos, uv }); }
      }
      if (parts.length) { fs.writeFileSync(`orig/${code}.json`, JSON.stringify({ file, parts, tex })); n++; }
      break;
    }
  } catch (e) { bad.push(code + ':' + e.message.slice(0, 40)); }
}
console.log('written', n, 'bad', bad.join(' | '), 'missing', want.filter((c) => !fs.existsSync(`orig/${c}.json`)).join(' '));
