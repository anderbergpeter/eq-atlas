import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go();
for (const id of ['barthal', 'kellek-felhammer', 'isobelle-losiwoo']) {
  await P.ev(`atlas.mobs.go(atlas.mobs.list.find((e) => e.id === '${id}'))`); await P.sleep(6000);
  console.log(await P.ev(`(() => { const A = atlas, e = A.mobs.list.find((x) => x.id === '${id}'), f = A.mobs.out.get(e); const m = f.mesh, c = A.cam.position; const q = m.getWorldDirection(new (c.constructor)()); return JSON.stringify({ id: e.id, keys: Object.keys(f), ek: Object.keys(e), rot: +m.rotation.y.toFixed(2), dir: [+q.x.toFixed(2), +q.z.toFixed(2)], cam: +Math.atan2(c.x - f.pos.x, c.z - f.pos.z).toFixed(2), h: f.h, out: A.mobs.out.size }); })()`));
}
P.done();
