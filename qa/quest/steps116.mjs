import { page } from './lib.mjs'; import fs from 'node:fs';
const Qs = JSON.parse(fs.readFileSync('atlas/data/quests.json'));
const want = process.argv[2].split(','); const tag = process.argv[3] || 's';
const ids = want.map((w) => Qs.find((q) => q.id === w) || Qs.find((q) => q.name.toLowerCase().includes(w.toLowerCase()))).filter(Boolean).map((q) => q.id);
console.log(ids.join(' '));
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 640, deviceScaleFactor: 1, mobile: false }); await P.go();
for (const id of ids) {
  const r = await P.ev(`(async () => { const A = atlas, U = A.ui.quests, s = (ms) => new Promise((r) => setTimeout(r, ms)); await U.open('${id}'); await s(500); const q = await U.quest('${id}'), out = [];
    for (let n = 1; n <= q.steps.length; n++) { U.at(q, n); await s(600); for (let k = 0; k < 80 && (A.busy || A.rig.anim); k++) await s(100); await s(900); const [who, zone, loc] = q.steps[n - 1].at[0]; const f = who && U.figure(who, zone); const o = f && A.mobs.out.get(f); let vis = null; if (o?.pos) { const v = o.pos.clone(); v.y += (o.h || 6) * .6; v.project(A.cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, pr = document.querySelector('#panel').getBoundingClientRect(); vis = v.z > 1 || x < 0 || x > innerWidth || y < 0 || y > innerHeight ? 'offscreen' : x < pr.right && x > pr.left && y > pr.top && y < pr.bottom ? 'behind card' : 'ok ' + Math.round(A.cam.position.distanceTo(o.pos)); }
      const near = document.querySelector('#panel .near')?.textContent; out.push([n, who || '-', zone, f ? (o ? vis : 'NOT OUT') : 'nofig', near ? near.slice(0, 70) : ''].join(' | ')); }
    return out.join('\\n') + '\\nbroken items: ' + [...document.querySelectorAll('#panel [data-it]')].map((b) => b.dataset.it).join(', '); })()`);
  console.log('== ' + id + '\n' + r); await P.shot(tag + '-' + id);
}
P.done();
