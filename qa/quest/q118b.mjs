import { page } from './lib.mjs';
const P = await page(); try { await P.size(1280, 720); await P.go();
for (const id of ['fisherman-convert', 'high-guard-battlestaff']) {
  for (let n = 0; n < 2; n++) {
    await P.ev(`atlas.ui.quests.open('${id}')`); await P.sleep(2500); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 900, y: 400 });
    const at = (sel, k) => P.ev(`(async () => { const e = document.querySelectorAll('#panel ${sel}')[${k}]; if (!e) return null; e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 500)); const r = e.getClientRects()[0], x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return [x, y, e === t || e.contains(t), e.textContent.trim().slice(0, 40)]; })()`);
    const i = await at('a[data-nf-item]', n); if (i) { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: i[0] - 2, y: i[1] }); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: i[0], y: i[1] }); await P.sleep(1000); console.log(id, 'item', i[3], 'on top', i[2], 'window', await P.ev(`document.querySelector('.nf-tip')?.innerText.replace(/\\s+/g, ' ').slice(0, 40) || 'none'`)); }
    await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 900, y: 400 }); await P.sleep(400);
    const c = await at('.say button', n); if (c) { await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.sleep(600); console.log(id, 'copy', c[3], 'on top', c[2], '->', await P.ev(`document.querySelectorAll('#panel .say button')[${n}]?.textContent.trim().slice(-20)`)); }
  }
}
} finally { P.done(); }
