// pictures of people, taken when the flight has ended: node qa/folk.mjs zone:Name ...
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.sleep(4000);
for (const a of process.argv.slice(2)) {
  const [zone, name] = a.split(':');
  const r = await P.ev(`(async () => { const A = atlas, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = A.mobs.list.find((x) => x.zone === '${zone}' && x.name === ${JSON.stringify(name)}); if (!e) return 'missing'; A.ui.hide(); A.mobs.go(e); await s(1500); for (let i = 0; i < 150 && (A.rig.anim || A.busy || A.structs.busy || A.terrain.pending.size); i++) await s(150); await s(2000); A.ui.hide(); return (e.hidden ? 'hidden ' : '') + (A.mobs.out.get(e)?.mesh ? 'drawn' : 'not drawn') + ' ' + e.id; })()`);
  console.log(a, r); if (r !== 'missing') await P.shot('f-' + zone + '-' + name.replace(/\W+/g, '_'));
}
P.done();
