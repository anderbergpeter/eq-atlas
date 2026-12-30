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
const CUT = {
  'no-geterror': '(() => { atlas.r.getContext().getError = () => 0; return 1 })()',
  'no-zones-load': 'atlas.structs.load = async () => {}; 1',
  'no-named': 'atlas.mobs.sync = () => {}; atlas.mobs.toggle(false); 1',
  'short-view': '(() => { const A = atlas; A.terrain.k *= .65; const u = A.plants.update.bind(A.plants); A.plants.update = (...a) => { u(...a); for (const i of A.plants.imps) if (i.d > 5000) i.m.visible = false; }; const su = A.structs.update.bind(A.structs); A.structs.update = (c, o, to) => { su(c, o, to); for (const [z, e] of A.structs.live) if (e.ready && A.structs.dist(z, c) > 2500) e.group.visible = e.sg.visible = false; }; const l = A.structs.load.bind(A.structs); A.structs.load = (z) => A.structs.dist(z, A.cam.position) < 2500 ? l(z) : Promise.resolve(); return 1 })()',
  'no-buildings': '(() => { const su = atlas.structs.update.bind(atlas.structs); atlas.structs.update = (c, o, to) => { su(c, o, to); for (const [, e] of atlas.structs.live) if (e.group) e.group.visible = e.sg.visible = false; }; return 1 })()',
  'no-trees': 'atlas.plants.group.visible = false; 1', 'no-ground': 'atlas.terrain.setVisible(false); atlas.terrain.update = () => {}; 1', 'no-water': 'atlas.ocean.visible = atlas.lakes.visible = false; 1', 'as-is': '1' };
if (variant !== 'as-is') console.log('cut', variant, await ev(CUT[variant]));
if (mode === 'walk') {
  for (const [name, zone] of [['Greater Faydark', 'gfaydark'], ['East Commonlands', 'ecommons'], ['West Freeport', 'freportw'], ['North Karana', 'northkarana']]) {
    await ev('__live()'); await ev(`(async () => { const c = atlas.labels.center['${zone}']; await Q.stand('${zone}', [c[0], 0, c[1]], { world: true, wait: 6000 }); await new Promise((r) => setTimeout(r, 2500)); return 1 })()`);
    console.log(name, 'still', JSON.stringify(await ev('__run(60)')));
    console.log(name, 'running', JSON.stringify(await ev(`__run(150, (i) => { const k = atlas.rig.keys; k.clear(); k.add('KeyW'); k.add('ShiftLeft'); if (i % 50 === 49) atlas.walk.yaw += 1.6; })`)));
  }
} else if (mode === 'run') {
  await ev('__live()'); await ev(`(async () => { const c = atlas.labels.center.freportw; await Q.stand('freportw', [c[0], 0, c[1]], { world: true, wait: 8000 }); await new Promise((r) => setTimeout(r, 2000)); return 1 })()`);
  console.log('running through', JSON.stringify(await ev(`(() => { const L = atlas.labels.center, way = ['freportw','ecommons','commons','northkarana'].map((z) => L[z]), W = atlas.walk; let k = 0, x = way[0][0], z = way[0][1]; return __hit(500, () => { const [tx, tz] = way[k + 1]; const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz); if (d < 40 && k < way.length - 2) k++; x += dx / d * 9; z += dz / d * 9; W.p.set(x, atlas.land(x, z) + 6, z); W.v?.set?.(0, 0, 0); W.yaw = Math.atan2(-dx, -dz); }); })()`)));
} else {
  await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 1000 });
  const prof = async (label, js) => { await send('Profiler.start'); const out = await ev(js); const { result: { profile: p } } = await send('Profiler.stop');
    const self = {}, byId = new Map(p.nodes.map((n) => [n.id, n])); const dt = p.timeDeltas; for (let i = 0; i < p.samples.length; i++) { const n = byId.get(p.samples[i]).callFrame, k = (n.functionName || '(anon)') + ' ' + n.url.split('/').pop().split('?')[0] + ':' + (n.lineNumber + 1); self[k] = (self[k] || 0) + (dt[i] || 0) / 1000; }
    const total = Object.entries(self).filter(([k]) => !/^\(idle\)|\(program\)/.test(k)).reduce((x, [, v]) => x + v, 0);
    console.log(label, JSON.stringify(out)); console.log('  busy ms ' + Math.round(total) + ' :: ' + Object.entries(self).filter(([k]) => !/^\(idle\)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => Math.round(v) + ' ' + k).join(' | ')); };
  const route = "const L = atlas.labels.center, way = ['freportw','ecommons','commons','northkarana','southkarana','qeytoqrg','qeynos'].map((z) => L[z]); const at = (u) => { const n = way.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; return [way[k][0] + (way[k + 1][0] - way[k][0]) * f, way[k][1] + (way[k + 1][1] - way[k][1]) * f]; };";
  for (const [name, D, frames] of [['flight D=600', 600, 300], ['flight D=2500', 2500, 200]]) {
    await ev('__live()'); await ev(`(async () => { atlas.walk.stop(); const c = atlas.labels.center.freportw; atlas.rig.fly(c[0], c[1], ${D}, { dur: 0, tilt: .45 }); await new Promise((r) => setTimeout(r, 8000)); return 1 })()`);
    await prof(name, `(async () => { ${route} return ${process.env.HIT ? '__hit' : '__run'}(${frames}, (i) => { const [x, z] = at(i / ${frames}); atlas.rig.fly(x, z, ${D}, { dur: 0, tilt: .45 }); }); })()`);
  }
}
ws.close(); process.exit(0);
