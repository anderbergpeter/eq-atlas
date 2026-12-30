import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720);
const settle = async () => { await P.sleep(2000); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(200); await P.sleep(3000); };
for (const id of process.argv.slice(2).map((s) => s.replace('OMEEK', 'o`meek'))) {
  await P.go(); await P.ev(`atlas.mobs.go(atlas.mobs.list.find((e) => e.id === '${id}'))`); await settle();
  const S = `(() => { const A = atlas, W = A.walk, e = A.mobs.list.find((x) => x.id === '${id}'), f = A.mobs.out.get(e); return JSON.stringify({ kind: A.W.zones[e.zone].kind, loc: e.loc, at: e.at?.map?.(Math.round), mode: A.mode, in: A.zoneIn, drawn: !!f?.mesh, fig: f && [f.pos.x, f.pos.y, f.pos.z].map(Math.round), cam: [A.cam.position.x, A.cam.position.y, A.cam.position.z].map(Math.round), walk: W.on, p: W.on ? [W.p.x, W.p.y, W.p.z].map(Math.round) : null }); })()`;
  console.log(id, 'visit', await P.ev(S)); await P.shot('one-' + id);
  await P.ev(`atlas.ui.bW.click()`); await settle(); console.log(id, 'walk ', await P.ev(S)); await P.shot('one-walk-' + id);
}
P.done();
