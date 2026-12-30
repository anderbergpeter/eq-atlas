// search every named through the page's own search box, look where the figure ends up, and picture it.
// node qa/named.mjs <tag> <width> <height> [from] [count]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), [tag, W, H, from = '0', count = '99'] = process.argv.slice(2), DIR = path.join(HERE, 'pics', 'named'); fs.mkdirSync(DIR, { recursive: true });
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(), logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push(d.params.args.map((a) => a.value ?? a.description ?? '').join(' ')); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&n=' + Date.now() });
await new Promise((r) => setTimeout(r, 1500));
for (let i = 0; i < 300; i++) { if ((await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) === true) break; await new Promise((r) => setTimeout(r, 300)); }
const ids = await ev('atlas.mobs.list.map((e) => e.id)');
const one = `async (ID) => {
  const a = atlas, M = a.mobs, e = M.list.find((x) => x.id === ID), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const q = document.querySelector('#q'); q.focus(); q.value = e.name; q.dispatchEvent(new Event('input'));
  const b = [...document.querySelectorAll('#hits button')], i = b.findIndex((x) => x.querySelector('span').textContent === e.name);
  if (i >= 0) b[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); else M.go(e);
  const r = { id: e.id, name: e.name, zone: e.zone, hit: i, hits: b.length };
  let f = null, t0 = performance.now();
  await sleep(600);
  while (performance.now() - t0 < 40000) { f = M.out.get(e); if (f && f.mesh && !a.busy && !a.rig.anim) break; await sleep(200); }
  await sleep(2500); f = M.out.get(e);
  if (!f || !f.mesh) return { ...r, out: false, mode: a.mode, zoneIn: a.zoneIn };
  const c = a.cam; c.updateMatrixWorld();
  const scr = (k) => { const v = f.pos.clone(); v.y += f.h * k; v.project(c); return [Math.round((v.x + 1) * innerWidth / 2), Math.round((1 - v.y) * innerHeight / 2), v.z < 1]; };
  const feet = scr(0), mid = scr(.5), top = scr(1), p = document.querySelector('#panel'), pr = p.hidden ? null : p.getBoundingClientRect();
  const under = (pt) => pr && pt[0] > pr.left && pt[0] < pr.right && pt[1] > pr.top && pt[1] < pr.bottom;
  const off = (pt) => !pt[2] || pt[0] < 0 || pt[0] > innerWidth || pt[1] < 0 || pt[1] > innerHeight;
  const w = a.walk, x = f.pos.x, z = f.pos.z; for (let k = 0; k < 2000 && !w.gather(x, z, 30); k++) await sleep(0);
  const fl = w.floor(x, z, f.pos.y + 8), land = a.mode === 'world' ? a.terrain.height(x, z) : -1e9;
  const floor = Math.max(fl, Math.abs(land - f.pos.y) < 60 || fl < -1e8 ? land : -1e9);
  return { ...r, out: true, mode: a.mode, shown: f.mesh.visible, tall: Math.round(f.h), px: Math.round(f.px), dist: Math.round(c.position.distanceTo(f.pos)), gap: floor > -1e8 ? Math.round((f.pos.y - floor) * 10) / 10 : null,
    feet: off(feet) ? 'off screen' : under(feet) ? 'under card' : 'ok', mid: off(mid) ? 'off screen' : under(mid) ? 'under card' : 'ok', top: off(top) ? 'off screen' : under(top) ? 'under card' : 'ok', screen: [feet.slice(0, 2), top.slice(0, 2)], card: pr ? [pr.left, pr.top, pr.right, pr.bottom].map(Math.round) : null };
}`;
const out = [];
for (const mid of ids.slice(+from, +from + +count)) {
  const r = await ev(`(${one})(${JSON.stringify(mid)})`);
  out.push(r); console.log(JSON.stringify(r));
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); fs.writeFileSync(path.join(DIR, `${tag}-${mid}.jpg`), Buffer.from(s.result.data, 'base64'));
  fs.appendFileSync(path.join(DIR, `${tag}.jsonl`), JSON.stringify(r) + '\n');
}
if (logs.length) console.log([...new Set(logs)].filter((l) => !/X4000|GPU stall/.test(l)).slice(0, 8).join('\n').slice(0, 1500));
ws.close(); process.exit(0);
