import { page } from './lib.mjs';
const P = await page(); await P.size(375, 812);
const list = process.argv[2].split(',');
for (const id of list) {
  await P.go(); await P.send('Performance.enable').catch(() => {});
  const n = await P.ev(`(async () => { window.qaMark = 1; window.qaLost = 0; document.querySelector('canvas').addEventListener('webglcontextlost', () => window.qaLost++); const U = atlas.ui.quests; const q = await U.quest('${id}'); await U.open('${id}'); return q.steps.length; })()`); await P.sleep(2500);
  const mem = async () => { await P.send('HeapProfiler.collectGarbage'); const h = await P.send('Runtime.getHeapUsage'); return h.result || h; };
  const out = []; let dead = null;
  for (let i = 1; i <= n; i++) {
    const c = await P.ev(`(() => { const b = [...document.querySelectorAll('#panel [data-d="1"]')].find((x) => x.getClientRects().length && !x.disabled); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    if (!c) { dead = 'no Next button at step ' + i; break; }
    await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] }); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const st = await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas; await s(250); const info = (A.renderer || A.r || A.gfx?.renderer)?.info; return JSON.stringify({ mark: window.qaMark, lost: window.qaLost, at: document.querySelector('#panel .walk span, #panel [data-d="1"]')?.parentElement?.textContent.replace(/\\s+/g, ' ').trim().slice(0, 30), geo: info?.memory.geometries, tex: info?.memory.textures, note: /phone closed|closed the page|page was closed/i.test(document.body.innerText) }); })()`);
    let v; try { v = JSON.parse(st); } catch { dead = 'no answer at step ' + i + ': ' + String(st).slice(0, 200); break; }
    if (v.mark !== 1 || v.lost || v.note) { dead = 'step ' + i + ' ' + st; break; }
    if (i % 3 === 0 || i === 1 || i === n) { const h = await mem(); out.push(i + ': heap ' + Math.round(h.usedSize / 1e6) + ' MB, buffers ' + Math.round((h.backingStorageSize || 0) / 1e6) + ' MB, geo ' + v.geo + ', tex ' + v.tex + ' [' + v.at + ']'); }
  }
  await P.sleep(12000); console.log('errors', P.logs.length, JSON.stringify(P.logs.slice(0, 3)), 'after rest', await P.ev(`JSON.stringify({ at: atlas.ui.quests.n, busy: !!atlas.busy, mode: atlas.mode, mark: window.qaMark })`)); await P.shot('fast-end'); console.log('==', id, n, 'steps', dead || 'no restart, no note'); console.log(out.join('\n'));
}
P.done();
