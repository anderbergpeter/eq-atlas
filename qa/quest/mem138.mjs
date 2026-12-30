// one long quest on a simulated phone, Next with the flight waited out; what the page holds at the start, the middle and the end
import { execSync } from 'node:child_process';
import { page } from './lib.mjs';
const P = await page(); await P.size(375, 812);
const hold = () => { const out = execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"Name='chrome.exe'\\" | Where-Object { $_.CommandLine -like '*eqatlas-qa-profile*' } | ForEach-Object { $t = if ($_.CommandLine -match '--type=([a-z-]+)') { $matches[1] } else { 'browser' }; \\"$t $($_.PrivatePageCount)\\" }"`).toString(); const by = {}; for (const l of out.split(/\r?\n/)) { const [t, b] = l.split(' '); if (b) by[t] = Math.max(by[t] || 0, Math.round(+b / 1e6)); } return 'page process ' + by.renderer + ' MB, graphics process ' + by['gpu-process'] + ' MB'; };
for (const id of process.argv[2].split(',')) {
  await P.go();
  const n = await P.ev(`(async () => { window.qaMark = 1; window.qaLost = 0; document.querySelector('canvas').addEventListener('webglcontextlost', () => window.qaLost++); const U = atlas.ui.quests; const q = await U.quest('${id}'); await U.open('${id}'); return q.steps.length; })()`); await P.sleep(3000);
  console.log(id, n, 'steps, phone mode', await P.ev(`matchMedia('(pointer: coarse)').matches`));
  const mem = async (label) => { await P.send('HeapProfiler.collectGarbage'); const h = await P.send('Runtime.getHeapUsage'), u = h.result || h; const i = JSON.parse(await P.ev(`(() => { const A = atlas, r = A.renderer || A.r || A.gfx?.renderer; return JSON.stringify({ g: r?.info.memory.geometries, t: r?.info.memory.textures }); })()`)); console.log(label + ': script memory ' + Math.round(u.usedSize / 1e6) + ' MB, buffers ' + Math.round((u.backingStorageSize || 0) / 1e6) + ' MB, ' + i.g + ' geometries, ' + i.t + ' textures; ' + hold()); };
  await mem('start'); let dead = null, worst = [];
  for (let i = 1; i <= n; i++) {
    const c = await P.ev(`(() => { const b = [...document.querySelectorAll('#panel [data-d="1"]')].find((x) => x.getClientRects().length && !x.disabled); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    if (!c) { dead = 'no Next button at step ' + i; break; }
    await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] }); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const st = await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas; await s(800); let q = null, still = 0; for (let k = 0; k < 120 && still < 5; k++) { await s(200); const c = A.cam.position; still = !A.busy && !A.rig.anim && q && c.distanceTo(q) < 1 ? still + 1 : 0; q = c.clone(); } await s(800); return JSON.stringify({ mark: window.qaMark, lost: window.qaLost, n: A.ui.quests.n, zone: document.querySelector('#herename')?.textContent, note: /phone closed|closed the page|page was closed/i.test(document.body.innerText) }); })()`);
    let v; try { v = JSON.parse(st); } catch { dead = 'no answer at step ' + i + ': ' + String(st).slice(0, 200); break; }
    if (v.mark !== 1 || v.lost || v.note) { dead = 'step ' + i + ' ' + st; break; }
    if (i % 4 === 0) worst.push(i + ' ' + v.zone + ': ' + hold());
    if (i === Math.round(n / 2)) await mem('middle (step ' + i + ')');
  }
  await mem('end'); console.log('every fourth step:\n' + worst.join('\n')); console.log('errors', P.logs.length, JSON.stringify(P.logs.slice(0, 3)), '|', dead || 'no restart, no lost picture, no note');
}
P.done();
