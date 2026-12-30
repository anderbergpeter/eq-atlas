import { page } from './quest/lib.mjs';
const P = await page(); await P.size(375, 812); await P.go(); await P.sleep(4000);
await P.ev(`atlas.mobs.go(atlas.mobs.list.find((e) => e.id === 'kellek-felhammer'))`); await P.sleep(10000);
const txt = `(document.querySelector('#panel')?.innerText || '').slice(0, 900).replace(/\\n+/g, ' | ')`;
console.log(await P.ev(txt));
console.log(await P.ev(`JSON.stringify({ sw: document.documentElement.scrollWidth, panel: (() => { const p = document.querySelector('#panel'), r = p.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width), p.scrollWidth, p.scrollHeight]; })(), wide: [...document.querySelectorAll('#panel *')].filter((e) => e.getBoundingClientRect().right > 376).length, buttons: [...document.querySelectorAll('#panel a, #panel button, #panel [data-item], #panel li, #panel tr')].slice(0, 14).map((e) => e.tagName + '.' + e.className + ' ' + e.innerText.slice(0, 30).replace(/\\n/g, ' ')) })`));
await P.shot('c-kellek');
P.done();
