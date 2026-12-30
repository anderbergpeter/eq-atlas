// 0.1.139: the window beside a row of the search, by mouse, arrow keys and wheel, in three window sizes
import { page } from './lib.mjs';
const P = await page();
const move = async (x, y) => { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x - 1, y }); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); };
const key = async (k, code) => { await P.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: code }); await P.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: code }); };
const type = async (t) => { await P.ev(`(() => { const i = document.querySelector('#q'); i.blur(); })()`); await P.sleep(300); await P.ev(`(() => { const i = document.querySelector('#q'); i.value = ''; i.focus(); })()`); await P.send('Input.insertText', { text: t }); await P.sleep(1500); };
const look = (hoverX, hoverY) => P.ev(`(() => { const tips = [...document.querySelectorAll('.nf-tip')].filter((t) => t.getClientRects().length), h = document.querySelector('#hits').getBoundingClientRect(); const under = ${hoverX == null} ? document.querySelector('#hits .sel') : document.elementFromPoint(${hoverX || 0}, ${hoverY || 0})?.closest('#hits button'); if (!tips.length) return { n: 0, row: under?.querySelector('span')?.textContent }; const t = tips[0].getBoundingClientRect(), b = under?.getBoundingClientRect(); const title = tips[0].querySelector('.nf-bar b')?.textContent, row = under?.querySelector('span')?.textContent; return { n: tips.length, row, title, match: !!row && !!title && (row.toLowerCase().includes(title.toLowerCase().replace(/^(spell|song): /, '')) || title.toLowerCase().includes(row.toLowerCase())), out: t.left < -1 || t.top < -1 || t.right > innerWidth + 1 || t.bottom > innerHeight + 1, onRow: !!b && Math.min(t.right, b.right) - Math.max(t.left, b.left) > 2 && Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top) > 2, onList: Math.min(t.right, h.right) - Math.max(t.left, h.left) > 2 && Math.min(t.bottom, h.bottom) - Math.max(t.top, h.top) > 2, cut: tips[0].scrollHeight > tips[0].clientHeight + 2 || tips[0].getBoundingClientRect().height > innerHeight - 8, size: [Math.round(t.width), Math.round(t.height)] }; })()`);
for (const [w, h] of [[1280, 720], [900, 500], [640, 400]]) {
  await P.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await P.go(); console.log('== ' + w + 'x' + h);
  const bad = {}, note = (k, v) => { (bad[k] ||= []).length < 6 && bad[k].push(v); bad['#' + k] = (bad['#' + k] || 0) + 1; }; let rows = 0, shown = 0;
  const judge = (how, r) => { rows++; if (!r.n) return note('no window (' + how + ')', r.row); shown++; if (r.n > 1) note('several', r.row); if (!r.match) note('other window than row (' + how + ')', r.row + ' / ' + r.title); if (r.out) note('outside', r.row + ' ' + r.size); if (r.onRow) note('covers its row', r.row); else if (r.onList) note('covers list', r.row); if (r.cut) note('cut', r.row + ' ' + r.size); };
  for (const q of ['qeynos', 'sword', 'naga', 'bone', 'spell: ice', 'coldain ring']) {
    await type(q);
    const pts = await P.ev(`(() => { const h = document.querySelector('#hits'), H = h.getBoundingClientRect(); return [...h.querySelectorAll('button')].map((b) => b.getBoundingClientRect()).filter((r) => r.top >= H.top - 1 && r.bottom <= Math.min(H.bottom, innerHeight) + 1).slice(0, 12).map((r) => [r.x + Math.min(80, r.width / 2), r.y + r.height / 2]); })()`);
    for (const [x, y] of pts) { await move(x, y); await P.sleep(120); judge('mouse ' + q, await look(x, y)); }
    if (q === 'sword') await P.shot('hv-' + w);
    // the wheel with the mouse resting on the list
    if (pts.length > 2) { const [x, y] = pts[2]; await move(x, y); for (let i = 0; i < 4; i++) { await P.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: 130 }); await P.sleep(450); const r = await look(x, y); if (r.row) judge('wheel ' + q, r); } }
    await move(w - 3, h - 3); await P.sleep(200); const left = await P.ev(`document.querySelectorAll('.nf-tip').length`); if (left) note('left behind after the mouse went away', q);
    // arrow keys
    await type(q); for (let i = 0; i < 16; i++) { await key('ArrowDown', 40); await P.sleep(90); judge('arrows ' + q, await look()); } await key('ArrowUp', 38); await P.sleep(100); judge('arrows ' + q, await look());
    // ways of closing
    await key('Escape', 27); await P.sleep(500); if (await P.ev(`document.querySelectorAll('.nf-tip').length`)) note('left behind after Escape', q);
  }
  await type('sword'); await key('ArrowDown', 40); await P.sleep(150); await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: w - 40, y: h / 2, button: 'left', clickCount: 1 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: w - 40, y: h / 2, button: 'left', clickCount: 1 }); await P.sleep(600); if (await P.ev(`document.querySelectorAll('.nf-tip').length`)) note('left behind after a click outside', 'sword');
  await type('qeynos'); await key('ArrowDown', 40); await P.sleep(150); await key('Enter', 13); await P.sleep(2500); if (await P.ev(`document.querySelectorAll('.nf-tip').length`)) note('left behind after Enter', 'qeynos');
  console.log('rows tried', rows, 'with a window', shown); for (const k of Object.keys(bad).filter((k) => k[0] !== '#')) console.log(' ', bad['#' + k], k, JSON.stringify(bad[k]));
}
P.done();
