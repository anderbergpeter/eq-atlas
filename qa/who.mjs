import { page } from './quest/lib.mjs';
const P = await page(); await P.size(375, 812); await P.go(); await P.sleep(3000);
console.log(await P.ev(`JSON.stringify({ v: document.body.innerText.match(/0\\.1\\.\\d+/)?.[0], n: atlas.mobs.list.length, folk: ['Puab Closk','Plagus Ladeson','Larn Brugal','Wolten Grafe','Menkes Tabolet','Guard Valon','Faren','Cain Darkmoore','Shintl Lowbrew','a decaying skeleton','orc centurion'].map((n) => { const e = atlas.mobs.list.filter((x) => x.name.toLowerCase() === n.toLowerCase()); return n + ':' + e.map((x) => x.zone + (x.hidden ? '(hidden)' : '')).join(','); }) })`));
await P.ev(`atlas.ui.quests.open('treant-fists', 1)`); await P.sleep(14000);
console.log(await P.ev(`(document.querySelector('#panel')?.innerText || '').slice(0, 700).replace(/\\n+/g, ' | ')`));
await P.shot('q-treant1'); P.done();
