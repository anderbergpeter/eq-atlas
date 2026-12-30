// does a tap on a search row also press what lies under the list
import { page } from './lib.mjs';
const P = await page(); await P.size(375, 812); await P.go();
await P.ev(`(async () => { const A = atlas; await A.mobs.go(A.mobs.list.find((x) => x.id === 'fippy-darkpaw')); })()`); await P.sleep(7000);
await P.ev(`(() => { document.querySelector('#panel .x, #panel [data-x], #panel button[aria-label="Close"]')?.click(); window.seen = []; document.addEventListener('click', (e) => window.seen.push((e.target.closest('[id]')?.id || e.target.tagName) + ':' + (e.target.textContent || '').trim().slice(0, 24)), true); })()`);
for (const [text, row] of [['Vox', 0], ['Lord Nagafen', 0], ['Lord Nagafen', 1], ['Lord Nagafen', 2]]) {
  await P.ev(`(() => { document.querySelector('#panel').hidden = true; document.querySelector('#q').blur(); })()`); await P.sleep(500);
  await P.ev(`(() => { const q = document.querySelector('#q'); q.focus(); q.value = ${JSON.stringify(text)}; q.dispatchEvent(new Event('input')); window.seen = []; })()`); await P.sleep(2500);
  const i = await P.ev(`(() => { const b = document.querySelectorAll('#hits button')[${row}]; const h = document.querySelector('#here, #herename')?.closest('button') || document.querySelector('#herename'); if (!b) return null; const r = b.getBoundingClientRect(), z = h.getBoundingClientRect(); return { row: b.textContent.slice(0, 60), x: 60, y: r.y + r.height / 2, pill: [Math.round(z.left), Math.round(z.top), Math.round(z.right), Math.round(z.bottom)], pillText: h.textContent.trim() }; })()`);
  if (!i) { console.log(text, row, 'no row'); continue; }
  await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: i.x, y: i.y }] }); await P.sleep(90); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await P.sleep(7000);
  console.log(text, 'row', row, JSON.stringify(i), '=> card', await P.ev(`document.querySelector('#panel').hidden ? '(shut)' : document.querySelector('#panel h2')?.textContent`), 'clicks', await P.ev(`JSON.stringify(window.seen)`));
  await P.shot('ghost-' + row + '-' + text.split(' ')[0]);
}
P.done();
