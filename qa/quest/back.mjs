import fs from 'node:fs'; import { page } from './lib.mjs';
const N = JSON.parse(fs.readFileSync('qa/quest/back46.json')); const [from, count] = process.argv.slice(2).map(Number);
const P = await page(); await P.size(640, 400); if (!from) { await P.go(); await P.sleep(3000); }
for (let k = from; k < Math.min(N.length, from + count); k++) {
  const v = N[k];
  const r = await P.ev(`(async () => { const A = atlas, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = A.mobs.list.find((x) => x.id === ${JSON.stringify(v.id)}) || A.mobs.list.find((x) => x.zone === '${v.zone}' && x.name === ${JSON.stringify(v.name)} && x.loc.join() === '${v.loc.join()}'); if (!e) return { none: 1 }; A.mobs.go(e); await s(1200); for (let i = 0; i < 100 && (A.rig.anim || A.busy || A.structs.busy || A.terrain.pending.size); i++) await s(150); await s(1500); const f = A.mobs.out.get(e); if (!f) return { drawn: 0 }; const p = f.pos; for (let i = 0; i < 2000 && !A.walk.gather(p.x, p.z, 10); i++) if (i % 20 === 19) await s(0); const fl = A.walk.floor(p.x, p.z, p.y + 4), ld = A.walk.land(p.x, p.z, p.y);
    return { drawn: 1, floor: fl < -1e8 ? null : Math.round(fl - p.y), land: ld < -1e8 ? null : Math.round(ld - p.y) }; })()`);
  console.log(k, v.zone, v.name, v.loc.map(Math.round).join(), JSON.stringify(r)); if (r.drawn) await P.shot(`f-${String(k).padStart(2, '0')}-${v.zone}-${v.name.replace(/\W+/g, '_')}`);
}
P.done();
