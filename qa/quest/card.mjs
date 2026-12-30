import { page } from './lib.mjs';
const P = await page(); await P.go();
const who = await P.ev(`(async () => { const U = atlas.ui.quests; await U.load(); const q = U.list.find((x) => /spirit aid/i.test(x.name)), full = await U.quest(q.id); const [w, zone] = full.steps[0].at[0]; const f = U.figure(w, zone); if (!f) return 'no figure ' + w; atlas.ui.mob(f); return f.name; })()`);
await P.sleep(3000);
const c = await P.ev(`(async () => { const b = document.querySelector('#panel [data-q]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 800)); const r = b.getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2, b.textContent.trim().slice(0, 30)]; })()`);
console.log(who, c && c[2]);
if (c) { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0] - 2, y: c[1] }); await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] }); await P.sleep(1200);
  console.log(await P.ev(`(() => { const W = [...document.querySelectorAll('.nf-tip')].map((t) => t.getBoundingClientRect()), p = document.querySelector('#panel').getBoundingClientRect(); return W.length + ' windows, outside ' + W.filter((r) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).length + ', over the card ' + W.filter((r) => Math.min(r.right, p.right) - Math.max(r.left, p.left) > 2 && Math.min(r.bottom, p.bottom) - Math.max(r.top, p.top) > 2).length; })()`));
  await P.shot('card-windows'); }
P.done();
