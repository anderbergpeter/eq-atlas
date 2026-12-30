import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page();
const click = async (sel, k = 0) => { const c = await P.ev(`(async () => { const e = [...document.querySelectorAll('${sel}')].filter((x) => x.getClientRects().length && x.getClientRects()[0].width > 0 && getComputedStyle(x).visibility !== 'hidden')[${k}]; if (!e) return null; e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 500)); const r = e.getClientRects()[0]; if (!r) return null; const x = r.x + Math.min(40, r.width / 2), y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return [x, y, e === t || e.contains(t), e.textContent.trim().slice(0, 30)]; })()`); if (!c) return 'MISSING ' + sel; await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] }); await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.sleep(1800); return 'pressed "' + c[3] + '"' + (c[2] ? '' : ' (COVERED)'); };
const state = () => P.ev(`(() => [...document.querySelectorAll('aside')].filter((a) => a.getClientRects().length && !a.hidden).map((a) => { const r = a.getBoundingClientRect(); return (a.id || a.className) + ': ' + (a.querySelector('h2')?.textContent || '?') + ' [' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ']' + (a.querySelector('.walk span') ? ' ' + a.querySelector('.walk span').textContent : ''); }).join(' ; ') || 'nothing open')()`);
const find = async (q) => { await P.ev(`(() => { const i = document.querySelector('#q'); i.focus(); i.value = ''; })()`); await P.send('Input.insertText', { text: q }); await P.sleep(900); return click('#hits button'); };
for (const [w, h] of [[375, 812]]) {
  await P.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }); await P.go(); console.log('== ' + w);
  await P.ev(`atlas.ui.quests.book()`); await P.sleep(2000);
  console.log('list -> quest', await click('#panel [data-q="taxes"]'), '|', await state());
  console.log('name in step', await click('#panel [data-at]'), '|', await state()); await P.shot('beside-' + w);
  if (w > 500) console.log('next step', await click('#panel [data-d="1"]'), '|', await state());
  console.log('cross of person card', await click('aside:not(#panel) [data-shut], aside:not(#panel) .x'), '|', await state());
  console.log('search', await find('gnoll paws'), '|', await state());
  console.log('arrow', await click('.back'), '|', await state());
  console.log('arrow', await click('.back'), '|', await state());
  console.log('arrow (if any)', await click('.back'), '|', await state());
  await P.ev(`atlas.ui.zone('freportw'); atlas.ui.addr('freportw')`); await P.sleep(2000);
  if (w > 500) { const c = await P.ev(`(async () => { const b = document.querySelector('#panel [data-q]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 700)); const r = b.getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2, b.textContent.trim().slice(0, 30)]; })()`); if (c) { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0] - 2, y: c[1] }); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] }); await P.sleep(900); console.log('zone card hover', c[2], await P.ev(`[...document.querySelectorAll('.nf-tip')].map((t) => { const r = t.getBoundingClientRect(); return t.querySelector('b')?.textContent + ' ' + (r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight ? 'in' : 'OUT'); }).join(', ') || 'no window'`)); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: w - 5, y: 5 }); } }
  console.log('zone card -> quest', await click('#panel [data-q]'), '|', await state());
  console.log('arrow to zone', await click('.back'), '|', await state());
}
P.done();
