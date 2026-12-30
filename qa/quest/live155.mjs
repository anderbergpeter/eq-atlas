// 0.1.155 on the public site: does Greater Faydark come up in the original look, and does the button go there and back
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720);
await P.ev(`localStorage.clear()`); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
const state = () => P.ev(`(async () => { const b = [...document.querySelectorAll('button')].find((x) => /original/i.test(x.textContent) && !/graphics files/i.test(x.textContent)); return (b ? '"' + b.textContent.trim() + '" pressed ' + b.getAttribute('aria-pressed') : 'no button') + ', original zones with trees up ' + (atlas.plants.old?.live.size ?? 'none') + ', haze ' + (await import('./js/gfx.js')).U.uAir?.value.w.toFixed(2); })()`);
await P.ev(`(async () => { await window.Q.stand('gfaydark', ${JSON.stringify(D['aleena-lightleaf'].slice(0, 3))}); await window.Q.frames(400); })()`);
console.log('as it comes:', await state());
const press = () => P.ev(`(async () => { [...document.querySelectorAll('button')].find((x) => /original/i.test(x.textContent))?.click(); await new Promise((r) => setTimeout(r, 8000)); })()`);
await press(); console.log('after one press:', await state()); await P.shot('live-1');
await press(); console.log('after two:', await state()); await P.shot('live-2');
P.done();
