import { page } from './lib.mjs';
const P = await page();
for (const n of process.argv.slice(2)) {
  const r = await P.ev(`(async () => { const a = window.atlas, e = a.mobs.list.find((m) => m.name === ${JSON.stringify(n)}); if (!e) return 'no such'; a.walk.stop(); a.rig.setFree(false); if (a.mode !== "world") await a.leave(); const k = document.getElementById('qahide'); k?.remove(); await a.mobs.go(e); for (let i = 0; i < 100; i++) { await new Promise((r) => setTimeout(r, 200)); if (!a.rig.anim && !a.busy && !a.structs.busy && !a.terrain.pending) break; } await new Promise((r) => setTimeout(r, 1500)); const o = a.mobs.out.get(e); return { zone: e.zone, loc: e.loc, pos: o && [o.pos.x, o.pos.y, o.pos.z].map(Math.round) }; })()`);
  console.log(n, JSON.stringify(r)); await P.shot('go-' + n.split(' ').join('-'));
}
P.done();
