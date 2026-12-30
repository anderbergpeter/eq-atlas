// a simulated phone turning round quickly on foot and in the air, also on a slow network; memory without the network recorder. node qa/turn.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const errs = []; let swapped = 0; const tag = process.env.OLD ? 'old' : 'new';
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Fetch.requestPaused') { const n = d.params.request.url.split('?')[0].split('/').pop(); swapped++; send('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body: fs.readFileSync('qa/old0164/' + n).toString('base64') }); } else if (d.method === 'Runtime.exceptionThrown') errs.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text || '').slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errs.push(d.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 200)); };
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mem = () => { const out = execFileSync('pwsh', ['-NoProfile', '-Command', "$a=Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\"; $root=($a | Where-Object { $_.CommandLine -like '*remote-debugging-port=9760*' -and $_.CommandLine -notlike '*--type=*' }).ProcessId; $kids=$a | Where-Object { $_.ParentProcessId -in $root }; $sum={ param($k) [math]::Round((($kids | Where-Object { $_.CommandLine -like \"*--type=$k*\" } | ForEach-Object { (Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue).PrivateMemorySize64 }) | Measure-Object -Sum).Sum/1MB) }; \"$(& $sum 'renderer') $(& $sum 'gpu-process')\""]).toString().trim().split(' ').map(Number); return { page: out[0], gpu: out[1] }; };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url: 'about:blank' }); await sleep(500);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
fs.mkdirSync('qa/pics/turn', { recursive: true });
const load = async () => { await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&r=' + Date.now() }); await sleep(2000); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await sleep(3000); await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()'); };
const snap = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/turn/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
const slow = async (on) => { if (on) { await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 90000, uploadThroughput: 40000 }); } else await send('Network.disable'); };
const after = async (tag) => { let t = 0; for (const [n, wait] of [['0', 0], ['1', 700], ['2', 2500], ['3', 8000]]) { await sleep(wait - t > 0 ? wait - t : 0); t = wait; await snap(`${tag}-${n}`); } };
await load();
console.log('coarse', await ev("matchMedia('(pointer: coarse)').matches"), 'mem', JSON.stringify(mem()));
// 1: memory over flights
let peak = 0; for (const s of ['qeynos', 'westwastes', 'freporte', 'greatdivide', 'gorenaire', 'paineel', 'severilous', 'everfrost', 'talendor', 'trakanon', 'firiona', 'commons', 'qeynos', 'greatdivide']) { await ev(`(async()=>{ const A=atlas, M=A.mobs, s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(A.W.zones['${s}']) A.go('${s}', true); else await M.go(M.find('${s}')); for(let k=0;k<100 && (A.busy||A.rig.anim);k++) await s(100); return 1 })()`); await sleep(4000); const m = mem(); peak = Math.max(peak, m.page); }
console.log('page memory peak over 14 flights', peak, 'now', JSON.stringify(mem()), 'errors', errs.length);
// 2 and 3: on foot and in the air, turn right round at once; fast and slow network
for (const net of ['fast', 'slow']) {
  for (const zone of ['commons', 'greatdivide', 'lakeofillomen']) {
    await load(); if (net === 'slow') await slow(true);
    await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.go('${zone}', true); for(let k=0;k<100 && (A.busy||A.rig.anim);k++) await s(100); await s(6000); await W.start(); for(let k=0;k<80 && (!A.rig.foot||W.glide);k++) await s(100); await s(6000); W.yaw=0; W.pitch=-0.05; await Q.frames(2); await s(4000); return 1 })()`);
    await snap(`${net}-walk-${zone}-start`);
    for (const [n, yaw] of [['back', Math.PI], ['right', -Math.PI / 2], ['home', 0]]) { await ev(`(async()=>{ atlas.walk.yaw=${yaw}; await Q.frames(1); await Q.draw(0); return 1 })()`); await after(`${net}-walk-${zone}-${n}`); }
    await ev('(async()=>{ atlas.walk.stop(); await Q.idle(); return 1 })()');
    await ev(`(async()=>{ const A=atlas, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.go('${zone}', true); for(let k=0;k<100 && (A.busy||A.rig.anim);k++) await s(100); await s(5000); A.rig.set?.({}); A.rig.tilt=0.25; A.rig.D=900; A.rig.update(0.016); await s(5000); return 1 })()`);
    await snap(`${net}-air-${zone}-start`);
    await ev('(async()=>{ atlas.rig.yaw+=Math.PI; atlas.rig.update(0.016); await Q.draw(0); return 1 })()'); await after(`${net}-air-${zone}-back`);
    await ev('(async()=>{ atlas.rig.yaw-=Math.PI; atlas.rig.update(0.016); await Q.draw(0); return 1 })()'); await after(`${net}-air-${zone}-home`);
    console.log(net, zone, 'done, errors', errs.length, 'tiles', await ev('atlas.terrain.tiles.size'));
    if (net === 'slow') await slow(false);
  }
}
console.log([...new Set(errs)].filter((e) => !/X4000/.test(e)).slice(0, 6).join(' || '));
await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.clearDeviceMetricsOverride'); await send('Emulation.setUserAgentOverride', { userAgent: '' });
ws.close(); process.exit(0);
