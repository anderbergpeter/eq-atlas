// where the time goes when walking and flying, on the lowest step, the user's window size. node qa/perf3.mjs walk|fly [variant]
import fs from 'node:fs';
const [mode = 'walk', variant = 'as-is', dsf = '1.5'] = process.argv.slice(2);
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: !!process.env.COLD });
await send('Emulation.setDeviceMetricsOverride', { width: 1707, height: 870, deviceScaleFactor: +dsf, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=-2&open&p=' + Date.now() }); await sleep(2500);
for (let i = 0; i < 300 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
await ev(`(() => { const A = atlas, R = A.r, gl = R.getContext(), px = new Uint8Array(4), s = (ms) => new Promise((r) => setTimeout(r, ms)); const acc = {}; const wrap = (o, n, k) => { const f = o[n].bind(o); o[n] = (...a) => { const t = performance.now(); const r = f(...a); acc[k] = (acc[k] || 0) + performance.now() - t; return r; }; };
  wrap(A.terrain, 'update', 'ground'); wrap(A.plants, 'update', 'plants'); wrap(A.structs, 'update', 'zones'); wrap(A.mobs, 'update', 'named'); wrap(A.rig, 'update', 'move');
  let long = 0, nl = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) { long += e.duration; nl++; } }).observe({ entryTypes: ['longtask'] });
  window.__run = async (frames, step) => { R.setAnimationLoop(null); await s(300); for (const k in acc) delete acc[k]; long = 0; nl = 0; const T = []; let calls = 0, tris = 0; const have = () => [A.structs.live.size, A.terrain.tiles.size]; const h0 = have();
    for (let i = 0; i < frames; i++) { step && step(i); const t0 = performance.now(); A.frame(1 / 30); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t0); calls += R.info.render.calls; tris += R.info.render.triangles; await s(6); }
    A.rig.keys.clear(); const S = T.slice().sort((a, b) => a - b), at = (q) => Math.round(S[Math.min(S.length - 1, Math.floor(q * S.length))]); const part = {}; for (const k in acc) part[k] = +(acc[k] / frames).toFixed(1); const h1 = have();
    return { median: at(.5), p90: at(.9), worst: at(1), over33: T.filter((v) => v > 33).length, over100: T.filter((v) => v > 100).length, js: part, longTasksOutsideMs: Math.round(long), longTasks: nl, drawCalls: Math.round(calls / frames), Mtri: +(tris / frames / 1e6).toFixed(2), size: R.domElement.width + 'x' + R.domElement.height, zones: h0[0] + '>' + h1[0], squares: h0[1] + '>' + h1[1] }; };
  const G = {}; for (const n of ['getError','getProgramParameter','getProgramInfoLog','getShaderInfoLog','getUniformLocation','linkProgram','compileShader','texImage2D','texSubImage2D','texImage3D','texSubImage3D','compressedTexSubImage2D','compressedTexSubImage3D','generateMipmap','bufferData']) { const f = gl[n].bind(gl); gl[n] = (...a) => { const t = performance.now(); const r = f(...a); G[n] = (G[n] || 0) + performance.now() - t; return r; }; }
  window.__hit = async (frames, step) => { R.setAnimationLoop(null); await s(300); const F = []; let last = performance.now(); const snap = () => ({ pr: R.info.programs.length, tx: R.info.memory.textures, ge: R.info.memory.geometries, zo: [...A.structs.live.values()].filter((e) => e.ready).length, sq: A.terrain.tiles.size });
    const first = snap(); let before = first; for (const k in G) delete G[k];
    for (let i = 0; i < frames; i++) { step && step(i); const t0 = performance.now(), out = t0 - last - 6; A.frame(1 / 30); const t1 = performance.now(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t2 = performance.now(); const now = snap(); const d = {}; for (const k in now) d[k] = now[k] - before[k]; before = now; const g = {}; for (const k in G) { if (G[k] > 3) g[k] = Math.round(G[k]); delete G[k]; } F.push({ i, cpu: Math.round(t1 - t0), gpu: Math.round(t2 - t1), out: Math.round(Math.max(0, out)), d, g }); last = t2; await s(6); }
    A.rig.keys.clear(); const tot = (f) => f.cpu + f.gpu + f.out; const slow = F.filter((f) => tot(f) > 50); const sum = (l, k) => Math.round(l.reduce((a, f) => a + f[k], 0)); const why = {}; for (const f of slow) { const c = f.d.pr > 0 ? 'new shader' : f.d.zo !== 0 ? 'zone arrived or left' : f.d.tx > 0 ? 'new pictures' : f.d.sq > 0 || f.d.ge > 0 ? 'new ground or shapes' : 'nothing new'; const w = why[c] ||= { n: 0, cpu: 0, gpu: 0, out: 0 }; w.n++; w.cpu += f.cpu; w.gpu += f.gpu; w.out += f.out; }
    const gt = {}; for (const f of slow) for (const k in f.g) gt[k] = (gt[k] || 0) + f.g[k];
    const whole = {}; for (const k in before) whole[k] = before[k] - first[k]; const all = F.map(tot).sort((a, b) => a - b); return { frames: F.length, p50: all[F.length >> 1], p99: all[Math.floor(F.length * .99)], whole, slow: slow.length, slowMs: Math.round(slow.reduce((a, f) => a + tot(f), 0)), why, glInSlow: gt, worst: slow.sort((a, b) => tot(b) - tot(a)).slice(0, 5) }; };
  window.__live = () => R.setAnimationLoop(() => A.frame()); return 1; })()`);
// A against B in the same page, block by block, so that whatever else the computer does hits both alike
const ab = `window.__ab = async (on, off, blocks = 24) => { const A = atlas, R = A.r, gl = R.getContext(), px = new Uint8Array(4), s = (ms) => new Promise((r) => setTimeout(r, ms)); R.setAnimationLoop(null); await s(200); const T = [[], []], C = [[], []], Tri = [[], []];
  for (let b = 0; b < blocks; b++) { const v = (b % 4 === 1 || b % 4 === 2) ? 1 : 0; (v ? on : off)(); for (let i = 0; i < 12; i++) { const t0 = performance.now(); A.frame(1 / 30); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now() - t0; if (i > 2) { T[v].push(t); C[v].push(R.info.render.calls); Tri[v].push(R.info.render.triangles); } await s(4); } }
  off(); const med = (l) => l.sort((a, b) => a - b)[l.length >> 1]; return { without: +med(T[0]).toFixed(1), withCut: +med(T[1]).toFixed(1), calls: med(C[0]) + '>' + med(C[1]), Mtri: (med(Tri[0]) / 1e6).toFixed(2) + '>' + (med(Tri[1]) / 1e6).toFixed(2) }; }; 1`;
await ev(ab);
// running with the keys held, as a player does: where the main thread's time goes, and how the memory moves
await send('HeapProfiler.enable'); await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 1000 });
const heap = async (gc) => { if (gc) await send('HeapProfiler.collectGarbage'); return ev('Math.round(performance.memory.usedJSHeapSize / 1048576)'); };
for (const [spot, zone, to] of [['East Commonlands', 'ecommons', 'commons'], ['West Freeport', 'freportw', 'ecommons']]) {
  await ev('__live()'); await ev(`(async () => { const c = atlas.labels.center['${zone}']; await Q.stand('${zone}', [c[0], 0, c[1]], { world: true, wait: 9000 }); await new Promise((r) => setTimeout(r, 5000)); atlas.r.setAnimationLoop(null); return 1 })()`);
  console.log(spot, 'heap MB before/after clearing', await heap(), await heap(true));
  await send('Profiler.start');
  const out = await ev(`(async () => { const A = atlas, W = A.walk, K = A.rig.keys, gl = A.r.getContext(), px = new Uint8Array(4), s = (ms) => new Promise((r) => setTimeout(r, ms)); const to = A.labels.center['${to}'], T = [], H = []; let turn = 0, last = W.p.clone(), dist = 0, prev = performance.now();
    for (let i = 0; i < 600; i++) { if (i % 30 === 29) { const moved = W.p.distanceTo(last); dist += moved; if (moved < 8) turn = turn ? 0 : 1.3; else turn = 0; last = W.p.clone(); H.push(Math.round(performance.memory.usedJSHeapSize / 1048576)); }
      W.yaw = Math.atan2(-(to[0] - W.p.x), -(to[1] - W.p.z)) + turn; K.clear(); K.add('KeyW'); K.add('ShiftLeft'); const t0 = performance.now(); A.frame(1 / 30); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t0); await s(6); }
    K.clear(); const S = T.slice().sort((a, b) => a - b); return JSON.stringify({ p50: Math.round(S[300]), p95: Math.round(S[570]), p99: Math.round(S[594]), over50: T.filter((v) => v > 50).length, ran: Math.round(dist), heapEvery30: H, zones: A.structs.live.size }); })()`);
  const { result: { profile: p } } = await send('Profiler.stop');
  const self = {}, byId = new Map(p.nodes.map((n) => [n.id, n])); for (let i = 0; i < p.samples.length; i++) { const n = byId.get(p.samples[i]).callFrame, k = (n.functionName || '(anon)') + ' ' + n.url.split('/').pop().split('?')[0] + ':' + (n.lineNumber + 1); self[k] = (self[k] || 0) + (p.timeDeltas[i] || 0) / 1000; }
  console.log(spot, out);
  console.log('  self ms :: ' + Object.entries(self).filter(([k]) => !/^\(idle\)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => Math.round(v) + ' ' + k).join(' | '));
  console.log('  heap MB after clearing', await heap(true));
}
ws.close(); process.exit(0);
