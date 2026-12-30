import { page } from './quest/lib.mjs';
const P = await page(); await P.size(375, 812); await P.go(); await P.sleep(2500);
for (const [q, n, tag] of [['cindls-polar-bears', 3, 'cindl'], ['langseax', 6, 'lang6'], ['langseax', 7, 'lang7'], ['gnoll-fur', 3, 'fur3'], ['ivan-mcmannus-remains', 5, 'ivan5']]) {
  await P.ev(`atlas.ui.quests.open('${q}', ${n})`); await P.sleep(8000);
  console.log(tag, await P.ev(`(() => { const p = document.querySelector('#panel'), l = p.querySelector('.quest li.on'); return JSON.stringify({ h: Math.round(l.getBoundingClientRect().height), top: Math.round(l.getBoundingClientRect().top - p.getBoundingClientRect().top), wide: [...l.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > 376).length, text: l.innerText.replace(/\\n+/g, ' | ').slice(0, 500) }); })()`));
  await P.shot('h-' + tag);
}
P.done();
