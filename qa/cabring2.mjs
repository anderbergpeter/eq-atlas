// the outer side of the passage: walk at it from outside, and picture it. node qa/fear3.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/fear-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
const IN = [-20961, 24.4, 1058], GATE = [-20962, 29, 1074];
await ev('Q.hideUI()');
// out of each Cabilis gate on foot, from 150 inside it, along the builder's way points, and back in. node qa/cabwalk.mjs
const src = fs.readFileSync('atlas/tools/eq/passes.mjs', 'utf8'); const i0 = src.indexOf('const COURT'), i1 = src.indexOf('};', src.indexOf("'cabwest,lakeofillomen'")) + 2; const CAB = eval(src.slice(i0, i1) + ' CABILIS');
const off = [65616, -25512], N = { 'cabeast,fieldofbone': [1, -1], 'cabeast,swampofnohope': [1, 1], 'cabwest,warslikswood': [-1, -1], 'cabwest,lakeofillomen': [-1, 1] };
const only = process.argv[2];
const RING = { 'cabeast,fieldofbone': [66226, 96, -26677], 'cabeast,swampofnohope': [66257, 96, -25438], 'cabwest,warslikswood': [64305, 96, -26179], 'cabwest,lakeofillomen': [64849, 96, -24729] };
const go = (z, from, to) => ev(`(async()=>{ const W=atlas.walk; await Q.stand('${z}', ${JSON.stringify(from)}, {world:true, wait:2000}); W._gate=()=>{}; const s=[W.p.x,W.p.y,W.p.z].map(Math.round); const r=await Q.go(${JSON.stringify(to)}, {D:3, max:40000, tries:8}); return JSON.stringify({ start:s, r:r.r, total:r.total, left:r.left, end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`);
const named = [65616 + -826, 100, -25512 + 591];
for (const key of ['cabeast,fieldofbone', 'cabeast,swampofnohope']) {
  if (only && !key.includes(only)) continue;
  for (const [n, from, to] of [['mouth to city', RING[key], [65330, 97, -25443]], ['named in Cabilis East to mouth', named, RING[key]]])
    console.log(key, n, await ev(`(async()=>{ const W=atlas.walk; await Q.stand('cabeast', ${JSON.stringify(from)}, {world:true, wait:2500}); W._gate=()=>{}; const s=[W.p.x,W.p.y,W.p.z].map(Math.round); const r=await Q.go(${JSON.stringify(to)}, {D:5, max:80000, tries:10}); return JSON.stringify({ start:s, r:r.r, total:r.total, left:r.left, end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`));
}
ws.close(); process.exit(0);
