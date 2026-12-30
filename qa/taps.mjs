// on a phone: fly to a named as the search does, then touch the screen like someone looking round, and see where the camera goes
// node taps.mjs "id,id,..."    (uses the QA Chrome on 9760)
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
export const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
const DESK = !!process.env.DESK;
await send('Emulation.setDeviceMetricsOverride', DESK ? { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false } : { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', DESK ? { enabled: false } : { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready && !!window.atlas.mobs?.ready')) !== true; i++) await sleep(200);
if (process.env.CURE) console.log(await ev((await import('node:fs')).readFileSync(new URL('./cure.js', import.meta.url), 'utf8')));
let last = [0, 0], clicks = 0, when = 0;
const mouse = (type, x, y, o = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, ...o });
const touch = async (type, pts) => { if (!DESK) return send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
  if (type === 'touchStart') { last = pts[0]; clicks = Date.now() - when < 400 ? clicks + 1 : 1; return mouse('mousePressed', ...last, { clickCount: clicks }); }
  if (type === 'touchMove') { last = pts[0]; return mouse('mouseMoved', ...last); }
  when = Date.now(); return mouse('mouseReleased', ...last, { clickCount: clicks }); };
export const tap = async (x, y) => { await touch('touchStart', [[x, y]]); await sleep(60); await touch('touchEnd', []); };
export const drag = async (x, y, dx, dy, n = 8) => { await touch('touchStart', [[x, y]]); for (let i = 1; i <= n; i++) { await sleep(25); await touch('touchMove', [[x + dx * i / n, y + dy * i / n]]); } await sleep(25); await touch('touchEnd', []); };
export const pinch = async (x, y, a, b, n = 10) => { const at = (d) => [[x - d / 2, y], [x + d / 2, y]]; await touch('touchStart', at(a)); for (let i = 1; i <= n; i++) { await sleep(25); await touch('touchMove', at(a + (b - a) * i / n)); } await sleep(25); await touch('touchEnd', []); };
export const state = () => ev(`(()=>{const a=atlas,r=a.rig,c=r.cam.position,e=a.mobs.goal,h=r.hold,p=h?.pos?.(); const q=p||e?.at; const d=q?Math.hypot(c.x-q.x,c.y-q.y,c.z-q.z):null; return {cam:[c.x,c.y,c.z].map(v=>Math.round(v*10)/10), dist:d&&Math.round(d), above:q&&Math.round(c.y-q.y), hold:!!h, orbit:!!r.at, anim:!!r.anim, D:Math.round(r.D), clear:h?.clear?Math.round(Math.min(1e6,h.clear(r.at?r.at.yaw:r.yaw))):null, ground:Math.round(r.base(c.x,c.z)-c.y), hash:location.hash, goal:e?.id}})()`);
export const go = async (mob) => { await ev(`(async()=>{const e=atlas.mobs.find(${JSON.stringify(mob)}); if(!e) return 0; await atlas.mobs.go(e); return 1})()`); for (let i = 0; i < 300; i++) { await sleep(200); if ((await ev('!atlas.busy && !atlas.rig.anim && !!atlas.rig.hold && !!atlas.mobs.out.get(atlas.mobs.goal) && atlas.rig.cam.position.distanceTo(atlas.mobs.out.get(atlas.mobs.goal).pos) < 600')) === true) break; } await sleep(2500); };
const move = (a, b) => Math.round(Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1], a.cam[2] - b.cam[2]));
const P = process.env.DESK ? [760, 300] : [195, 260];
if (process.argv[2]) {
  for (const mob of process.argv[2].split(',')) {
    await go(mob); if (DESK) { const h0 = await state(); for (let i = 0; i < 6; i++) await mouse('mouseMoved', 700 + i * 30, 330, { button: 'none', buttons: 0 }); await sleep(800); const h1 = await state(); console.log(JSON.stringify({ mob, mouseOnlyMoved: move(h0, h1) })); }
    const s0 = await state(); if (s0.goal !== mob) { console.log(JSON.stringify({ mob, missing: true })); continue; }
    await tap(...P); await sleep(1500); const s1 = await state();
    await drag(P[0] - 40, P[1], 60, 0); await sleep(1500); const s2 = await state();
    await tap(...P); await sleep(90); await tap(...P); await sleep(2500); const s3 = await state();
    console.log(JSON.stringify({ mob, double: { moved: move(s2, s3), dist: s3.dist, hold: s3.hold }, before: { dist: s0.dist, above: s0.above }, tap: { moved: move(s0, s1), dist: s1.dist, above: s1.above, clear: s1.clear, orbit: s1.orbit, hashChanged: s1.hash !== s0.hash && s1.hash }, drag: { moved: move(s1, s2), dist: s2.dist, above: s2.above, clear: s2.clear, hashChanged: s2.hash !== s1.hash && s2.hash } }));
  }
  ws.close(); process.exit(0);
}
