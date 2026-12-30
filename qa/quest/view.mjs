import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.sleep(3000);
for (const n of process.argv.slice(2)) {
  await P.ev(`(async () => { const A = atlas, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = A.mobs.list.find((x) => x.name === ${JSON.stringify(n)}); if (!e) return "none"; A.mobs.go(e); await s(1500); for (let i = 0; i < 100 && (A.rig.anim || A.busy || A.structs.busy || A.terrain.pending.size); i++) await s(150); await s(2500); return A.mobs.out.get(e) ? "drawn" : "not drawn"; })()`).then((r) => console.log(n, r));
  await P.shot('view-' + n.replace(/\W+/g, '_'));
}
P.done();
