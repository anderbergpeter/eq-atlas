import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go('');
console.log(await P.ev(`(async () => { const i = document.querySelector('input[type=search], input'); i.focus(); i.value = 'Queen Klaknak'; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 1500)); return 1; })()`));
await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700, y: 81 }); for (const type of ['mousePressed', 'mouseReleased']) await P.send('Input.dispatchMouseEvent', { type, x: 700, y: 81, button: 'left', clickCount: 1 }); await P.sleep(16000); await P.sleep(2000); await P.shot('klaknak');
P.done();
