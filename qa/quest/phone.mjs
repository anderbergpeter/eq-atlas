// on a phone, inside a dungeon: which buttons are there
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(390, 844); await P.go(''); await P.sleep(8000);
const ui = `JSON.stringify({ w: innerWidth, h: innerHeight, cls: document.body.className, buttons: [...document.querySelectorAll('button')].map((b) => { const r = b.getBoundingClientRect(); return { t: (b.textContent.trim() || b.getAttribute('aria-label') || b.id || '?').slice(0, 18), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), vis: getComputedStyle(b).visibility, shown: !!r.width && b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) }; }).filter((b) => b.shown).map((b) => b.t + '@' + b.x + ',' + b.y) })`;
console.log('world:', await P.ev(ui));
await P.ev(`(async () => { await atlas.enter('blackburrow'); await new Promise((r) => setTimeout(r, 7000)); return 1; })()`);
console.log('dungeon:', await P.ev(ui)); await P.shot('phone-dungeon');
P.done();
