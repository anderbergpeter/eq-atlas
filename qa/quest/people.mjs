// original figures (local server only; pictures stay here): a visit to each, original left, ours right
import fs from 'node:fs'; import { page } from './lib.mjs';
const [from, to, phone] = [+process.argv[2], +process.argv[3], process.argv[4] === 'phone'];
const pick = JSON.parse(fs.readFileSync('qa/quest/pics/pick.json')).slice(from, to);
const P = await page(); const [W, H] = phone ? [375, 812] : [1280, 720]; await P.size(W, H); await P.go('&orig');
await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (id, tag) => {
  const r = await P.ev(`(async () => { const A = atlas, T = await import('three'), g = A.mobs.out.get(window.cur); if (!g) return null; window.Q.hideUI(${phone ? 'false' : ''}); A.cam.updateMatrixWorld(true); const at = (dy) => { const v = new T.Vector3(g.pos.x, g.pos.y + dy, g.pos.z).project(A.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }; const b = at(0), t = at(g.h); return { b, t, far: Math.round(A.cam.position.distanceTo(g.pos)) }; })()`);
  await P.sleep(700);
  let clip = { x: 0, y: 0, width: W, height: H, scale: 1 };
  if (r && !phone) { const h = Math.abs(r.b[1] - r.t[1]), side = Math.min(H, Math.max(90, h * 1.45)); clip = { x: Math.max(0, Math.min(W - side, r.t[0] - side / 2)), y: Math.max(0, Math.min(H - side, (r.b[1] + r.t[1]) / 2 - side / 2)), width: side, height: side, scale: 360 / side }; }
  const d = (await P.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip })).result.data;
  fs.writeFileSync(`qa/quest/pics/p-${phone ? 'ph-' : ''}${id}-${tag}.jpg`, Buffer.from(d, 'base64'));
};
const wait = (orig) => P.ev(`(async () => { for (let i = 0; i < 90; i++) { const g = atlas.mobs.out.get(window.cur); if (g && String(g.M.id).startsWith('orig:') === ${orig}) { await new Promise((r) => setTimeout(r, 900)); return g.M.id; } await new Promise((r) => setTimeout(r, 200)); } const g = atlas.mobs.out.get(window.cur); return g ? 'STILL ' + g.M.id : 'NOT OUT'; })()`);
const toggle = () => P.ev(`(() => { const b = [...document.querySelectorAll('button')].find((x) => /original/i.test(x.textContent)); window.Q.hideUI(false); b.click(); return b.getAttribute('aria-pressed'); })()`);
for (const p of pick) {
  await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas; const e = window.cur = A.mobs.list.find((x) => x.id === ${JSON.stringify(p.id)}); window.Q.hideUI(false); await A.mobs.go(e); let q = null, still = 0; for (let k = 0; k < 150 && still < 7; k++) { await s(200); const c = A.cam.position; still = !A.busy && !A.rig.anim && q && c.distanceTo(q) < 1 ? still + 1 : 0; q = c.clone(); } await s(1500); })()`);
  const o = await wait(true); await shot(p.id, 'orig'); await toggle(); const u = await wait(false); await shot(p.id, 'ours'); await toggle();
  console.log(p.id, '|', o, '|', u);
}
P.done();
