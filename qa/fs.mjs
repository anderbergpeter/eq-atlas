import { page } from './quest/lib.mjs';
const P = await page(); await P.size(640, 400); await P.go(); await P.sleep(4000);
const q = `(() => { const A = atlas; const e = atlas.mobs.list.find((x) => x.id === 'a-forbidden-scribe'), f = atlas.mobs.out.get(e); return JSON.stringify({ name: e.name, hidden: e.hidden, loc: e.loc, mode: atlas.mode, zin: atlas.zoneIn, drawn: !!f?.mesh, hash: location.hash, tall: e.tall, room: e.room, cam: A.cam.position.toArray().map(Math.round), fig: f?.pos.toArray().map(Math.round), anim: !!A.rig.anim }); })()`;
await P.ev(`atlas.mobs.go(atlas.mobs.list.find((e) => e.id === 'a-forbidden-scribe'))`);
for (const t of [3000, 6000, 8000]) { await P.sleep(t); console.log(await P.ev(q)); }
await P.shot('s-scribe'); P.done();
