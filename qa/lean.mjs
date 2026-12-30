// a simulated phone flying between far places: pictures, errors, memory of the test browser. OLD=1 serves the script files of 0.1.64. node qa/lean.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const errs = []; let swapped = 0; const tag = process.env.OLD ? 'old' : 'new';
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Fetch.requestPaused') { const n = d.params.request.url.split('?')[0].split('/').pop(); swapped++; send('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body: fs.readFileSync('qa/old0164/' + n).toString('base64') }); } else if (d.method === 'Runtime.exceptionThrown') errs.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text || '').slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) errs.push(d.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 200)); };
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mem = () => { const out = execFileSync('pwsh', ['-NoProfile', '-Command', "$a=Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\"; $root=($a | Where-Object { $_.CommandLine -like '*remote-debugging-port=9760*' -and $_.CommandLine -notlike '*--type=*' }).ProcessId; $kids=$a | Where-Object { $_.ParentProcessId -in $root }; $sum={ param($k) [math]::Round((($kids | Where-Object { $_.CommandLine -like \"*--type=$k*\" } | ForEach-Object { (Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue).PrivateMemorySize64 }) | Measure-Object -Sum).Sum/1MB) }; \"$(& $sum 'renderer') $(& $sum 'gpu-process')\""]).toString().trim().split(' ').map(Number); return { page: out[0], gpu: out[1] }; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'about:blank' }); await sleep(500);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
if (process.env.OLD) await send('Fetch.enable', { patterns: ['gfx', 'plants', 'structs', 'terrain', 'walk'].map((n) => ({ urlPattern: `*/js/${n}.js*` })) }); else await send('Fetch.disable');
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await sleep(4000);
console.log(tag, 'swapped', swapped, 'coarse', await ev("matchMedia('(pointer: coarse)').matches"), 'level', await ev('atlas.level'), 'start', JSON.stringify(mem()));
const snap = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/lean/${tag}-${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
const stops = ['qeynos', 'westwastes', 'freporte', 'greatdivide', 'gorenaire', 'paineel', 'severilous', 'everfrost', 'talendor', 'trakanon', 'firiona', 'commons', 'qeynos', 'westwastes', 'freporte', 'greatdivide'];
const peak = { page: 0, gpu: 0 };
for (const [i, s] of stops.entries()) {
  const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const who=M.find?.(${JSON.stringify(s)}); if(A.W.zones[${JSON.stringify(s)}]) A.go(${JSON.stringify(s)}, true); else if(who) await M.go(who); else return 'unknown'; for(let k=0;k<100 && (A.busy||A.rig.anim);k++) await s(100); return 1 })()`);
  await sleep(700); await snap(`${String(i).padStart(2, '0')}-${s}-a`); await sleep(6000); await snap(`${String(i).padStart(2, '0')}-${s}-b`);
  const m = mem(); peak.page = Math.max(peak.page, m.page); peak.gpu = Math.max(peak.gpu, m.gpu);
  console.log(tag, i, s, r === 1 ? '' : String(r).slice(0, 120), 'page', m.page, 'MB, gpu', m.gpu, 'MB, tiles', await ev('atlas.terrain.tiles.size'), 'errors', errs.length);
}
// on foot in two places: ground, grass and houses close up
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [zone, loc] of [['qeynos', null], ['commons', null]]) {
  console.log(tag, 'walk', zone, await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.go('${zone}', true); for(let k=0;k<100 && (A.busy||A.rig.anim);k++) await s(100); await s(3000); await W.start(); for(let k=0;k<80 && (!A.rig.foot||W.glide);k++) await s(100); await s(5000); return W.on===true||!!A.rig.foot })()`));
  for (let k = 0; k < 4; k++) { await ev(`(async()=>{ atlas.walk.yaw=${k}*Math.PI/2; atlas.walk.pitch=-0.12; await Q.frames(2); await Q.draw(900); return 1 })()`); await snap(`walk-${zone}-${k}`); }
  const m = mem(); console.log(tag, 'walk', zone, 'page', m.page, 'gpu', m.gpu, 'errors', errs.length); await ev('(async()=>{ atlas.walk.stop(); await Q.idle(); return 1 })()');
}
console.log(tag, 'peak page', peak.page, 'gpu', peak.gpu, 'errors', errs.length, [...new Set(errs)].slice(0, 6).join(' || '));
await send('Fetch.disable'); await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.clearDeviceMetricsOverride'); await send('Emulation.setUserAgentOverride', { userAgent: '' });
ws.close(); process.exit(0);
