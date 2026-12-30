import { page } from './lib.mjs';
const P = await page(); if (process.env.PC) await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); else await P.size(375, 812); await P.go();
const visit = (id) => P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas, e = A.mobs.list.find((x) => x.id === '${id}'); A.rig.setFree(false); await A.mobs.go(e); let q = null, still = 0; for (let k = 0; k < 160 && still < 8; k++) { await s(200); const c = A.cam.position; still = !A.busy && !A.rig.anim && q && c.distanceTo(q) < 1 ? still + 1 : 0; q = c.clone(); } await s(1500); return e.zone; })()`);
const state = (label) => P.ev(`(() => { const A = atlas, M = A.mobs, keep = M._clear(A.cam), away = [...M.out].filter(([e, f]) => f?.mesh && !keep(f)).map(([e]) => e.id); window.away ||= []; if (away.length) window.away = away; return ${JSON.stringify(label)} + ': not drawn ' + JSON.stringify(away) + ' | of those before: ' + window.away.map((id) => { const e = M.list.find((x) => x.id === id), f = M.out.get(e); return id + (!f?.mesh ? ' gone' : (keep(f) ? ' drawn' : ' hidden') + (f.mesh.visible === false ? ' (mesh off)' : '')); }).join(', ') + ' | hold ' + (A.rig.hold?.of?.id || '-') + ' walk ' + !!A.walk.on; })()`);
const tap = async (sel) => { const c = await P.ev(`(() => { const e = [...document.querySelectorAll('${sel}')].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, e.textContent.trim().slice(0, 20)]; })()`); if (!c) return 'missing ' + sel; await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] }); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await P.sleep(2500); return 'tapped ' + c[2]; };
for (const id of (process.env.IDS || 'phaeril-nightshire').split(',')) {
  console.log('==', id, await visit(id)); await P.ev('window.away = null'); console.log(await state('visiting')); await P.shot('b-' + id + '-1');
  console.log(await tap('#panel .x')); console.log(await state('card shut')); await P.shot('b-' + id + '-2');
  await visit(id); console.log(await state('visiting again'));
  console.log(await tap('#b-walk')); console.log(await state('on foot')); await P.shot('b-' + id + '-3');
  await P.ev('atlas.walk.stop(); atlas.ui.hide()'); await P.sleep(1500);
}
console.log(await P.ev(`[...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => (b.id || '') + ':' + b.textContent.trim().slice(0, 12)).join(' | ')`));
P.done();
