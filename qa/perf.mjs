// performance of the atlas: bytes over the net, memory, processor and graphics load at each stage of a visit
// node perf.mjs [url] [--stages load,city,...]   Starts its own headless Chrome (port 9761) with an empty cache and stops it.
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PORT = 9761, dir = path.join(os.tmpdir(), 'eqatlas-qa-profile');
const wipe = () => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { console.log('profile left behind: ' + e.code); } };
wipe();
// gone however the run ends
process.on('exit', () => { try { chrome.kill(); } catch {} wipe(); });
const url = process.argv[2] || 'https://anderbergpeter.github.io/eq-atlas/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), MB = (n) => +(n / 1048576).toFixed(1);
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const chrome = spawn(exe, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + dir, '--window-size=1920,1080', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--hide-scrollbars', ...(process.env.GPUFLAGS ? process.env.GPUFLAGS.split(' ') : ['--force_high_performance_gpu']), 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 100; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (tabs.find((t) => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(), reqs = new Map(); let errors = [];
const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId && { sessionId }) })); });
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); return; } const p = d.params, k = (d.sessionId || '') + p?.requestId;
  if (d.method === 'Target.attachedToTarget') { send('Network.enable', {}, p.sessionId); send('Runtime.runIfWaitingForDebugger', {}, p.sessionId); }
  else if (d.method === 'Network.requestWillBeSent') reqs.set(k, { url: p.request.url, wire: 0, raw: 0, status: 0, done: false });
  else if (d.method === 'Network.responseReceived') { const q = reqs.get(k); if (q) { q.status = p.response.status; q.enc = p.response.headers['content-encoding'] || p.response.headers['Content-Encoding'] || ''; q.cache = p.response.headers['cache-control'] || p.response.headers['Cache-Control'] || ''; q.from = p.response.fromDiskCache; } }
  else if (d.method === 'Network.dataReceived') { const q = reqs.get(k); if (q) q.raw += p.dataLength; }
  else if (d.method === 'Network.loadingFinished') { const q = reqs.get(k); if (q) { q.wire = p.encodedDataLength; q.done = true; } }
  else if (d.method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text); };
export const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Performance.enable'); await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
const ps = (cmd) => JSON.parse(execFileSync('powershell', ['-NoProfile', '-Command', cmd], { encoding: 'utf8', maxBuffer: 1 << 24 }) || '[]');
const procs = () => [].concat(ps(`Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -like '*${path.basename(dir)}*' } | ForEach-Object { [pscustomobject]@{ id = $_.ProcessId; type = $(if ($_.CommandLine -match '--type=([a-z-]+)') { $matches[1] } else { 'browser' }); priv = $_.PrivatePageCount; cpu = ($_.KernelModeTime + $_.UserModeTime) / 1e7 } } | ConvertTo-Json -Compress`));
const gpuMem = (pid) => [].concat(ps(`Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory | Where-Object { $_.Name -like 'pid_${pid}_*' } | ForEach-Object { [pscustomobject]@{ d = $_.DedicatedUsage; s = $_.SharedUsage } } | ConvertTo-Json -Compress`)).reduce((a, x) => ({ d: a.d + x.d, s: a.s + x.s }), { d: 0, s: 0 });
const gpuUse = (pid) => [].concat(ps(`Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine | Where-Object { $_.Name -like 'pid_${pid}_*engtype_3D' } | ForEach-Object { [pscustomobject]@{ u = $_.UtilizationPercentage } } | ConvertTo-Json -Compress`)).reduce((a, x) => a + x.u, 0);
const metrics = async () => Object.fromEntries((await send('Performance.getMetrics')).result.metrics.map((m) => [m.name, m.value]));
let mark = 0;
const net = () => { const l = [...reqs.values()].slice(mark); mark = reqs.size; const by = {}; for (const q of l) { const u = q.url.split('?')[0]; const g = /^blob:|^data:/.test(q.url) ? null : /\/t\/.*\.bin$/.test(u) ? 'land tiles' : /\/s\//.test(u) ? 'buildings' : /\/tex\//.test(u) ? 'textures' : /named\/models/.test(u) ? 'monster models' : /named/.test(u) ? 'named data+code' : /\/vendor\//.test(u) ? 'three.js' : /\.js$/.test(u) ? 'code' : /\/data\/|\/open\//.test(u) ? 'map data' : 'other'; if (!g) continue; const e = (by[g] ??= { n: 0, wire: 0, raw: 0 }); e.n++; e.wire += q.wire; e.raw += q.raw; } const t = Object.values(by).reduce((a, e) => ({ n: a.n + e.n, wire: a.wire + e.wire, raw: a.raw + e.raw }), { n: 0, wire: 0, raw: 0 }); return { total: { files: t.n, overNetMB: MB(t.wire), unpackedMB: MB(t.raw) }, by: Object.fromEntries(Object.entries(by).sort((a, b) => b[1].wire - a[1].wire).map(([k, e]) => [k, `${e.n} files, ${MB(e.wire)} MB (${MB(e.raw)} unpacked)`])) }; };
export async function measure(name, secs = 5) {
  const p0 = procs(), m0 = await metrics(), t0 = Date.now(), f0 = await ev('window.atlas?.r?.info?.render?.frame || 0');
  await sleep(secs * 1000);
  const m1 = await metrics(), f1 = await ev('window.atlas?.r?.info?.render?.frame || 0'), t = (Date.now() - t0) / 1000, p1 = procs();
  const gp = p1.find((x) => x.type === 'gpu-process'), rd = p1.filter((x) => x.type === 'renderer').sort((a, b) => b.priv - a.priv)[0];
  const cpu = (x) => x ? Math.round((x.cpu - (p0.find((y) => y.id === x.id)?.cpu ?? 0)) / t * 100) : 0;
  const r = await ev(`(()=>{const a=window.atlas; if(!a?.ready) return null; let geo=0; const seen=new Set(); a.scene.traverse((o)=>{const g=o.geometry; if(!g) return; for(const k of [...Object.values(g.attributes), g.index]) { const arr=k?.data?.array||k?.array; if(arr&&!seen.has(arr.buffer)){seen.add(arr.buffer); geo+=arr.byteLength;} }}); return {tiles:a.terrain.tiles.size, geometries:a.r.info.memory.geometries, textures:a.r.info.memory.textures, triangles:a.r.info.render.triangles, drawCalls:a.r.info.render.calls, geometryMB:+(geo/1048576).toFixed(0), quality:a.quality, frameMs:+a.ft.toFixed(1)}})()`);
  return { stage: name, memoryMB: { allProcesses: MB(p1.reduce((s, x) => s + x.priv, 0)), page: rd ? MB(rd.priv) : 0, graphicsProcess: gp ? MB(gp.priv) : 0, jsHeap: MB(m1.JSHeapUsedSize), videoMemory: gp ? MB(gpuMem(gp.id).d) : 0, sharedGpu: gp ? MB(gpuMem(gp.id).s) : 0 }, load: { mainThreadBusyPct: Math.round((m1.TaskDuration - m0.TaskDuration) / t * 100), pageCpuPct: cpu(rd), gpuProcCpuPct: cpu(gp), gpu3dPct: gp ? gpuUse(gp.id) : 0, framesPerSec: Math.round((f1 - f0) / t) }, scene: r };
}
export const out = (o) => console.log(JSON.stringify(o));
export async function start() { const t0 = Date.now(); mark = reqs.size; await send('Page.navigate', { url }); for (let i = 0; i < 600; i++) { await sleep(100); if ((await ev('!!window.atlas?.ready')) === true) break; } return (Date.now() - t0) / 1000; }
export async function stop() { if (errors.length) console.log('page errors: ' + errors.slice(0, 4).join(' | ').slice(0, 500)); await send('Browser.close').catch(() => {}); await sleep(800); chrome.kill(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
export { net, send, sleep, metrics };
