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
// the same views on Very high in a low sun, to compare two versions: node qa/ab.mjs <folder>
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
// OLD=<file>: serve that in place of js/ultra.js, to see the version before
let swapped = 0; if (process.env.OLD) { const body = fs.readFileSync(process.env.OLD).toString('base64'); ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.method === 'Fetch.requestPaused') { swapped++; send('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body }); } }); await send('Fetch.enable', { patterns: [{ urlPattern: '*js/ultra.js*' }] }); }
const dir = 'qa/pics/' + process.argv[2]; fs.mkdirSync(dir, { recursive: true });
for (const t of [17.6, 7.2]) {
  await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=3&open&t=' + t + '&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
  await ev('(()=>{ const e=document.createElement("style"); e.textContent="body>*:not(#view):not(canvas){visibility:hidden}"; document.head.append(e); return 1 })()');
  for (const who of ['gorenaire', 'talendor', 'klandicar', 'severilous', 'kelorek-dar', 'knari-morawk', 'garton-viswin', 'place:gfaydark', 'place:freporte']) {
    const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, who=${JSON.stringify(who)}, s=(ms)=>new Promise(r=>setTimeout(r,ms)); for(let i=0;i<100 && !M.ready;i++) await s(100); if(who.startsWith('place:')) { A.go(who.slice(6), true); await s(5000) } else { const e=M.find(who); await M.go(e); let f; for(let i=0;i<150;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } } for(let i=0;i<100 && (A.busy||A.rig.anim||A.terrain.pending.size>4);i++) await s(200); await s(2500); return 1 })()`);
    if (r !== 1) { console.log(who, t, String(r).slice(0, 160)); continue; }
    const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`${dir}/${who.replace(':', '-')}-${t}.jpg`, Buffer.from(p.result.data, 'base64'));
  }
  console.log('time', t, 'done', process.env.OLD ? 'old file served ' + swapped : '');
}
ws.close(); process.exit(0);
