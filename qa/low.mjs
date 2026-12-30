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
// places below the sea: look level (at the horizon) from eye height at several graphics steps; is there a pale line?
const spots = [['cauldron','aqua goblin'], ['unrest','estate'], ['innothule','swamp'], ['erudsxing','sea']];
for (const q of [-2, 0, 1, 3]) {
  await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=' + q + '&open&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
  await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
  for (const [name, zone, local] of [['cauldron', 'cauldron', [-1307, 113]], ['butcher-shore', 'butcher', [3263, 1360]], ['innothule', 'innothule', [-519, -306]], ['unrest', 'unrest', [39, 663]]]) {
    for (const [i, yaw] of [0, 1.57, 3.14].entries()) {
      const r = await ev(`(async()=>{ const A=atlas, W=A.walk, w=A.W.zones['${zone}'], k=w.turn?1:-1, x=k*${local[1]}+w.off[0], z=k*${local[0]}+w.off[1], s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(${i}===0){ A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('${zone}', [x, A.terrain.height(x,z)+2, z], {world:true, wait:2500}); W._gate=()=>{}; } W.yaw=${yaw}; W.pitch=0.0; await Q.frames(3); await s(1800); return Math.round(W.p.y) })()`);
      const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`${dir}/${name}-${q}-${i}.jpg`, Buffer.from(p.result.data, 'base64'));
      if (q === -2 && i === 0) console.log(name, 'stands at height', r);
    }
  }
  console.log('level', q, 'done');
}
ws.close(); process.exit(0);
