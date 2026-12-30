import { page } from './lib.mjs'; import fs from 'node:fs';
const Qs = JSON.parse(fs.readFileSync('qa/quest/quests-live.json'));
const want = process.argv[2].split('|');
const ids = want.map((w) => { const x = Qs.find((q) => q.id === w); const l = x ? [x] : Qs.filter((q) => q.name.toLowerCase().includes(w)); if (!l.length) console.log('NOT IN LIST', w); return l[0]?.id; }).filter(Boolean);
const P = await page(); try {
for (const [w, h] of [process.argv[3] === 'phone' ? [375, 812] : [1280, 720]]) {
  await P.size(w, h); await P.go();
  for (const id of ids) {
    const r = await P.ev(`(async () => { const A = atlas, U = A.ui.quests, s = (ms) => new Promise((r) => setTimeout(r, ms)); await U.open('${id}'); await s(1500); const p = document.querySelector('#panel'), q = await U.quest('${id}'), o = { steps: q.steps.length };
      o.plain = [...p.querySelectorAll('[data-it]')].map((b) => b.dataset.it).filter((n) => !/\\b(copper|silver|gold|platinum|faction|experience)\\b/i.test(n));
      const items = [...p.querySelectorAll('a[data-nf-item]')]; o.items = items.length; o.copy = p.querySelectorAll('.say button').length;
      const nameless = []; let wide = p.scrollWidth - p.clientWidth; o.sideScroll = wide > 2 ? wide : 0;
      if (${w} > 500) { for (let n = 1; n <= q.steps.length; n++) { U.at(q, n); await s(300); for (let k = 0; k < 80 && (A.busy || A.rig.anim); k++) await s(100); await s(1500); const [who, zone, loc] = q.steps[n - 1].at[0]; const zn = A.mode === 'world' ? A.zoneHere(A.rig.T.x, A.rig.T.z) : A.zoneIn; const f = who && U.figure(who, zone); if (zn !== zone) nameless.push(n + ':' + (who || '-') + ' wanted ' + zone + ' got ' + zn + (loc ? '' : ' (no loc)')); else if (f && !A.mobs.out.get(f)) nameless.push(n + ': ' + who + ' figure not out'); else if (f && A.cam.position.distanceTo(A.mobs.out.get(f).pos) > 90) nameless.push(n + ': ' + who + ' camera ' + Math.round(A.cam.position.distanceTo(A.mobs.out.get(f).pos)) + ' away'); else if (!f && !loc) nameless.push(n + ': ' + who + ' no figure no loc'); } o.flights = nameless; }
      return JSON.stringify(o); })()`);
    console.log(w, id, r);
    // the item window and the Copy button, with a real pointer
    const at = (sel) => P.ev(`(() => { const e = document.querySelector('#panel ${sel}'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getClientRects()[0]; return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    const i = await at('a[data-nf-item]'); if (i) { await P.sleep(400); if (w > 500) { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: i[0] - 2, y: i[1] }); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: i[0], y: i[1] }); } else { await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: i[0], y: i[1] }] }); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      await P.sleep(900); console.log('   window', await P.ev(`(() => { const t = document.querySelector('.nf-tip'); if (!t || !t.getClientRects().length) return 'none'; const r = t.getBoundingClientRect(); return (r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight ? 'inside' : 'OUTSIDE ' + [r.left, r.top, r.right, r.bottom].map(Math.round)) + ': ' + t.innerText.replace(/\\s+/g, ' ').slice(0, 60); })()`)); await P.shot('q118-' + w + '-' + id); await P.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 }); await P.ev(`document.querySelector('.nf-tip')?.remove(); atlas.ui.quests.open('${id}')`); await P.sleep(900); }
    const c = await at('.say button'); if (c) { await P.sleep(400); await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.sleep(500); console.log('   copy', await P.ev(`document.querySelector('#panel .say button span')?.textContent`)); }
  }
}
} finally { P.done(); }
