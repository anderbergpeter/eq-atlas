import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go('#quest/bard-epic/1'); await P.sleep(4000);
const H = async () => { const r = await P.send('Page.getNavigationHistory'); return r.result.entries.slice(Math.max(0, r.result.currentIndex - 8), r.result.currentIndex + 1).map((e) => e.url.replace(/^.*?(#|$)/, '#')); };
console.log('before', await H());
for (let i = 0; i < 2; i++) { await P.ev(`document.querySelector('#panel [data-d="1"]').click()`); await P.sleep(5000); }
console.log('after two Next', await H());
P.done();
