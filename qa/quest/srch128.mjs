import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await P.go(); 


const type = async (q) => { await P.ev(`(() => { const i = document.querySelector('#q'); i.focus(); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await P.send('Input.insertText', { text: q }); await P.sleep(900); return P.ev(`(() => { const i = document.activeElement; const box = document.querySelector('#hits'); return box ? [...box.querySelectorAll('button, li, a, [role=option]')].filter((e) => e.getClientRects().length).slice(0, 7).map((e) => e.innerText.replace(/\\s+/g, ' ').slice(0, 45)).join(' | ') : 'no list'; })()`); };
for (const q of ['feerrot', 'ferrott', 'feerrott', 'feerot', 'nektulos forrest', 'high pass', 'highpas', 'oggock', 'ak anon', 'qeynos south', 'butcherblok', 'great divde', 'erudin palace', 'sol ro', 'solro', 'bone field']) console.log(q.padEnd(18), await type(q));
P.done();
