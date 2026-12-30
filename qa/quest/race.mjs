import { page } from './lib.mjs';
const P = await page(); const [w, h] = [+(process.argv[2] || 1280), +(process.argv[3] || 720)]; await P.size(w, h);
const S = `(() => { const p = document.querySelector('#panel'), A = atlas; return 'card ' + p.querySelector('li.on')?.dataset.step + ' | view ' + A.mode + ' ' + (A.zoneIn || '') + ' | ' + location.hash; })()`;
for (const wait of [300, 1000, 2000, 3500]) {
  await P.go('#quest/bard-epic/7'); await P.sleep(2500);
  await P.ev(`document.querySelector('#panel [data-d="1"]').click()`); await P.sleep(wait);
  await P.ev(`document.querySelector('#panel .num[data-n="10"]').click()`); await P.sleep(6000);
  console.log('dungeon step 8, then after', wait, 'ms surface step 10:', await P.ev(S));
}
P.done();
