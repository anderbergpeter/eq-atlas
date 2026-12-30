import { page } from './lib.mjs';
const P = await page(); await P.size(375, 812); await P.go();
console.log(await P.ev(`(async () => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'More'); b.click(); await new Promise((r) => setTimeout(r, 900)); return [...document.querySelectorAll('button, a')].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.textContent.trim()).join(' | ') + ' :: ' + document.querySelector('#panel').innerText.replace(/\\s+/g, ' ').slice(0, 300); })()`));
await P.shot('more-375');
P.done();
