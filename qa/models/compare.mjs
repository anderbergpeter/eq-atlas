import fs from 'node:fs'; import { page } from '../quest/lib.mjs'; import pairs from './pairs.mjs';
const J = (f) => JSON.parse(fs.readFileSync('atlas/named/' + f)), all = [...J('named.json').named, ...J('vendors.json').vendors];
const P = await page(), W = 230, H = 270; fs.mkdirSync('qa/models/pics', { recursive: true });
const rows = pairs.map((p) => ({ ...p, e: all.find((e) => e.model === p.model && (!p.race || e.race === p.race)) })).filter((r) => r.e);
const [from, to] = [+process.argv[2] || 0, +process.argv[3] || rows.length];
await P.send('Emulation.setDeviceMetricsOverride', { width: W * 2, height: H * 2, deviceScaleFactor: 1, mobile: false });
await P.send('Page.navigate', { url: 'http://127.0.0.1:8141/atlas/named/index.html?shot' }); for (let i = 0; i < 100 && (await P.ev('!!window.ready')) !== true; i++) await P.sleep(300);
await P.ev(`{ const b = document.querySelector('#b-man'); if (b.getAttribute('aria-pressed') === 'true') b.click(); }`); await P.sleep(300);
for (const r of rows.slice(from, to)) r.ours = await P.ev(`(async () => { const G = gallery; await G.show(G.list.find((x) => x.id === ${JSON.stringify(r.e.id)})); const f = G.cur; if (!f) return null; f.still = true; const h = f.h, w = (f.M.wide || f.M.scale * .6) * (f.e.look?.size || 1), out = [];
  G.cam.clearViewOffset(); G.cam.aspect = ${W / H}; G.cam.updateProjectionMatrix(); const D = Math.max(h * .60, w * .62 / ${W / H}) / Math.tan(G.cam.fov * Math.PI / 360);
  for (const a of [0, .7, Math.PI / 2, Math.PI]) { G.ctl.target.set(0, h * .5, 0); G.cam.position.set(Math.sin(a) * D, h * .5 + D * .02, Math.cos(a) * D); for (let i = 0; i < 3; i++) G.frame(10 + i * .001); out.push(G.r.domElement.toDataURL('image/jpeg', .9)); } return out; })()`);
await P.send('Page.navigate', { url: 'http://127.0.0.1:8141/qa/models/orig.html' }); for (let i = 0; i < 50 && (await P.ev('!!window.ok')) !== true; i++) await P.sleep(200);
const got = rows.slice(from, to).filter((r) => Array.isArray(r.ours)); console.log('rendered', got.length, 'of', to - from, rows.length, rows.slice(from, to).filter((r) => !Array.isArray(r.ours)).map((r) => r.model + ':' + r.ours));
for (let k = 0; k * 5 < got.length; k++) { const d = await P.ev(`compose(${JSON.stringify(got.slice(k * 5, k * 5 + 5).map((r) => ({ label: r.model + (r.race ? ' (' + r.race + ')' : '') + ' – ' + r.e.name, code: fs.existsSync('qa/models/orig/' + r.code + '.json') ? r.code : '', ours: r.ours })))}, ${W}, ${H})`); if (!d?.startsWith('data:')) { console.log('got', d); break; } fs.writeFileSync(`qa/models/pics/${process.env.OUT || 'cmp'}-${String((from / 5) + k).padStart(2, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
P.done();
