import { page } from './quest/lib.mjs';
const P = await page(); await P.go(); await P.sleep(3000);
for (const [w, h] of [[375, 812], [812, 375], [820, 1180]]) {
  await P.size(w, h); await P.sleep(1500);
  console.log(w + 'x' + h, await P.ev(`(async () => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'More' && x.offsetParent); const vis = () => [...document.querySelectorAll('button, a')].filter((x) => /^Quests$/i.test(x.textContent.trim()) && x.getBoundingClientRect().width > 0 && getComputedStyle(x).visibility !== 'hidden'); const before = vis().length; b?.click(); await new Promise((r) => setTimeout(r, 900)); const q = vis(); const r = q[0]?.getBoundingClientRect(); b?.click(); return JSON.stringify({ more: !!b, before, after: q.length, at: r && [r.left, r.top, r.right, r.bottom].map(Math.round), ph: document.querySelector('#q').placeholder }); })()`));
}
await P.size(1280, 720); await P.ev(`atlas.ui.quests.open('bard-epic', 7)`); await P.sleep(16000);
await P.ev(`[...document.querySelectorAll('#panel button')].find((b) => /^Next/.test(b.textContent))?.click()`); await P.sleep(300);
await P.ev(`document.querySelector('#panel .quest li[data-step="10"]')?.click(); (atlas.ui.quests.go || atlas.ui.quests.open).call(atlas.ui.quests, 'bard-epic', 10)`); await P.sleep(16000);
console.log('race', await P.ev(`JSON.stringify({ lit: document.querySelector('#panel .quest li.on')?.dataset.step, mode: atlas.mode, zone: atlas.zoneIn, hash: location.hash, near: atlas.zoneAt(atlas.rig.T.x, atlas.rig.T.z) })`));
console.log(await P.ev(`JSON.stringify(['fear','qeynos','freportw','felwithea','akanon','neriakc','cabeast','oggok','grobb','paineel','erudnext','kaladima','rivervale','halas','kaladimb','firiona','overthere','chardok','sebilis','charasis','karnor','kurn','dalnir','droga','veeshan','frontiermtns','lakeofillomen','cabwest','citymist','timorous','dreadlands','burningwood'].map((z) => [z, atlas.W.zones[z]?.desc || atlas.W.zones[z]?.about || atlas.W.zones[z]?.text || null]))`));
console.log(await P.ev(`Object.keys(atlas.W.zones.qeynos).join()`));
P.done();
