import { page } from './quest/lib.mjs';
const P = await page(); await P.size(375, 812); await P.go(); await P.sleep(4000);
const q = (e) => P.ev(e);
await q(`atlas.mobs.go(atlas.mobs.list.find((e) => e.id === 'kellek-felhammer'))`); await P.sleep(10000);
// a ware: tap it
await q(`(() => { const a = [...document.querySelectorAll('#panel li a')].find((x) => /Wyvern/.test(x.innerText)); a.scrollIntoView({ block: 'center' }); a.click(); return a.href; })()`).then((h) => console.log('href', h));
await P.sleep(3000);
console.log(await q(`location.hash + ' || ' + (document.querySelector('#item, .item, #win, dialog[open]')?.innerText || 'no item window found: ' + [...document.body.children].filter((e) => e.offsetParent || getComputedStyle(e).position === 'fixed').map((e) => e.id || e.className).join()).slice(0, 400).replace(/\\n+/g, ' | ')`));
await P.shot('c-item');
// search for a ware and a shopkeeper
for (const s of ['wyvern flesh', 'kellek', 'bone chips']) {
  await q(`(() => { const i = document.querySelector('#q'); i.focus(); i.value = '${s}'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`); await P.sleep(1500);
  console.log(s, '->', await q(`[...document.querySelectorAll('#hits button')].slice(0, 5).map((e) => e.innerText.replace(/\\n/g, ' ')).join(' / ')`));
}
await P.shot('c-search'); P.done();
