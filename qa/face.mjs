// every shopkeeper of the given zones: is there a wall right in front, or all round? node qa/face.mjs zone ...
import fs from 'node:fs';
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); const t0 = Date.now();
const done = new Set(fs.existsSync('qa/face.jsonl') ? fs.readFileSync('qa/face.jsonl', 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id) : []);
await P.ev(`window.__m = async (ids, skip) => { const A = atlas, W = A.walk, out = [], V = A.cam.position.constructor;
  const first = A.mobs.list.find((e) => e.id === ids[0]); A.mobs.go(first); const s = (ms) => new Promise((r) => setTimeout(r, ms)); await s(900); for (let i = 0; i < 80 && (A.rig.anim || A.busy || A.structs.busy || A.terrain.pending.size); i++) await s(150); await s(1200);
  const f0 = A.mobs.out.get(first); if (!f0?.mesh) return JSON.stringify([{ id: first.id, zone: first.zone, nofig: true }]);
  for (const id of ids) { const e = A.mobs.list.find((x) => x.id === id), f = A.mobs.out.get(e); if (!f?.mesh || f.pos.distanceTo(f0.pos) > 140) continue;
    for (let i = 0; i < 300 && !W.gather(f.pos.x, f.pos.z, 20); i++) await s(5);
    const k = f.h / 8, yaw = f.mesh.rotation.y, at = new V(f.pos.x, f.pos.y + f.h * .75, f.pos.z);
    const clear = async (a) => { const d = new V(Math.sin(a), 0, Math.cos(a)); for (const far of [1.2, 2.5, 4, 6]) if (!(await W.sees({ origin: at.clone(), direction: d }, far * Math.max(1, k)))) return far; return 9; };
    const round = []; for (let i = 0; i < 8; i++) round.push(await clear(yaw + i * Math.PI / 4));
    out.push({ id, zone: e.zone, loc: e.loc, front: round[0], back: round[4], round, hidden: !!e.hidden }); }
  return JSON.stringify(out); }; 1`);
const zones = process.argv.slice(2);
let todo = JSON.parse(await P.ev(`JSON.stringify(atlas.mobs.list.filter((e) => e.shop && ${JSON.stringify(zones)}.includes(e.zone)).map((e) => [e.id, e.zone]))`)).filter(([id]) => !done.has(id));
console.log('to do', todo.length);
while (todo.length && Date.now() - t0 < 480000) {
  const z = todo[0][1], ids = todo.filter((x) => x[1] === z).map((x) => x[0]);
  const r = await P.ev(`__m(${JSON.stringify(ids)})`); if (typeof r !== 'string' || r[0] !== '[') { console.log(ids[0], r); todo.shift(); continue; }
  const got = JSON.parse(r); if (!got.length) got.push({ id: ids[0], zone: z, nofig: true });
  for (const g of got) fs.appendFileSync('qa/face.jsonl', JSON.stringify(g) + '\n');
  const s = new Set(got.map((g) => g.id)); todo = todo.filter((x) => !s.has(x[0]));
}
console.log('left', todo.length);
P.done();
