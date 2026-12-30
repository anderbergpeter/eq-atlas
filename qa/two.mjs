import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.sleep(4000);
for (const id of ['kalatrina-plossen']) {
  console.log(await P.ev(`(async () => { const A = atlas, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = A.mobs.list.find((x) => x.id === '${id}'); A.ui.hide(); A.mobs.go(e); await s(1500); for (let i = 0; i < 200 && (A.rig.anim || A.busy || A.structs.busy || A.terrain.pending.size); i++) await s(150); await s(2500); const f = A.mobs.out.get(e); return JSON.stringify({ id: e.id, loc: e.loc, hidden: !!e.hidden, fig: f?.pos.toArray().map(Math.round), h: f?.h, cam: A.cam.position.toArray().map(Math.round), ground: Math.round(A.terrain.height(f.pos.x, f.pos.z)) }); })()`));
  await P.shot('t-' + id);
  await P.ev(`atlas.walk.start()`); await P.sleep(6000);
  console.log(await P.ev(`JSON.stringify({ walk: atlas.walk.on, p: atlas.walk.p.toArray().map(Math.round) })`)); await P.shot('t-walk-' + id);
  await P.ev(`atlas.walk.stop()`); await P.sleep(1500);
}
P.done();
