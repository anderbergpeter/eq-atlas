import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go();
console.log(await P.ev(`atlas.mobs.list.filter((e) => e.zone === 'qeynos' && /moreo/i.test(e.name)).map((e) => e.id + ' ' + e.name).join()`));
P.done();
