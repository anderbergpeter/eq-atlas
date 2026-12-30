import { page } from './quest/lib.mjs';
const P = await page(); await P.size(640, 400); await P.go(); await P.sleep(4000);
for (const id of process.argv.slice(2)) {
  await P.ev(`atlas.ui.hide(); atlas.mobs.go(atlas.mobs.list.find((e) => e.id === '${id}'))`); await P.sleep(5500); await P.ev(`atlas.ui.hide(); 1`); await P.sleep(1200); await P.shot('s-' + id);
}
P.done();
