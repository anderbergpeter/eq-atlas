// standing in walk mode in a forest and turning round, as with the mouse. node qa/perf9.mjs <atlas url> [limit]
const [base = 'http://localhost:8141/atlas/', mode = 'plain'] = process.argv.slice(2);
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1707, height: 870, deviceScaleFactor: 1.5, mobile: false });
await send('Page.navigate', { url: base + '?q=-2&open&p=' + Date.now() }); await sleep(3000);
for (let i = 0; i < 200 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
console.log('version', await ev('window.V?.version'), 'quality', await ev('atlas.level ?? atlas.quality'));
await ev(`(() => { const A = atlas, R = A.r, gl = R.getContext(), px = new Uint8Array(4), loop = () => R.setAnimationLoop(() => A.frame());
  window.__stand = async (zone) => { loop(); A.walk.stop(); await new Promise((r) => setTimeout(r, 500)); const c = A.labels.center[zone]; A.ground(); A.rig.setFree(false); A.rig.fly(c[0], c[1], 120, { dur: 0 }); await new Promise((r) => setTimeout(r, 3000)); await A.walk.start(); await new Promise((r) => setTimeout(r, 12000)); return !!A.rig.foot; };
  const stats = (T) => { const S = T.slice().sort((a, b) => a - b); return [Math.round(S[S.length >> 1]), Math.round(S[Math.floor(S.length * .95)]), Math.round(S[S.length - 1]), T.filter((v) => v > 33).length]; };
  /* as the player sees it: the time between pictures on the screen, turning all the while */
  window.__spin = (turns) => new Promise((ok) => { const n = 63 * turns, T = []; let i = 0, last = 0, calls = 0, tri = 0; R.setAnimationLoop(() => { A.walk.yaw += .1; A.frame(); calls += R.info.render.calls; tri += R.info.render.triangles; const now = performance.now(); if (last) T.push(now - last); last = now; if (++i >= n) { loop(); const per = []; for (let k = 0; k < turns; k++) per.push(stats(T.slice(k * 63, (k + 1) * 63))); ok({ turn_median_p95_max_over33: per, calls: Math.round(calls / n), Mtri: +(tri / n / 1e6).toFixed(2), zones: A.structs.live.size }); } }); });
  /* the limit, as a trial: nothing further off than r feet is drawn */
  window.__limit = (r) => { if (!window.__wrapped) { __wrapped = 1; const T = A.terrain, tu = T.update.bind(T), su = A.structs.update.bind(A.structs), pu = A.plants.update.bind(A.plants);
      T.update = (...a) => { tu(...a); if (__r) { const c = A.cam.position; for (const t of T.drawn) if (Math.hypot(Math.max(t.X - c.x, 0, c.x - t.X - t.sp), Math.max(t.Z - c.z, 0, c.z - t.Z - t.sp)) > __r) t.mesh.visible = t.sm.visible = false; } };
      A.structs.update = (...a) => { su(...a); if (__r) for (const [z, e] of A.structs.live) if (e.ready && A.structs.dist(z, A.cam.position) > __r) e.group.visible = e.sg.visible = false; };
      A.plants.update = (...a) => { pu(...a); if (__r) for (const i of A.plants.imps) if (i.d > __r) i.m.visible = false; }; } window.__r = r; };
  window.__ab = async (r) => { R.setAnimationLoop(null); const T = [[], []], C = [[], []]; for (let turn = 0; turn < 8; turn++) { const v = (turn % 4 === 1 || turn % 4 === 2) ? 1 : 0; __limit(v ? r : 0); for (let i = 0; i < 63; i++) { A.walk.yaw += .1; const t0 = performance.now(); A.frame(1 / 30); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T[v].push(performance.now() - t0); C[v].push(R.info.render.calls * 1e9 + R.info.render.triangles); await new Promise((k) => setTimeout(k, 4)); } } __limit(0); loop(); const mid = (l) => { l.sort((a, b) => a - b); return l[l.length >> 1]; }; const d = (v) => { const c = mid(C[v]); return Math.floor(c / 1e9) + ' calls ' + ((c % 1e9) / 1e6).toFixed(2) + ' Mtri'; }; return { asNow_median_p95_max_over33: stats(T[0]), asNow: d(0), limited: stats(T[1]), limitedDraws: d(1) }; };
  return 1; })()`);
for (const zone of ['gfaydark', 'kithicor', 'ecommons', 'northkarana']) {
  const on = await ev(`__stand('${zone}')`);
  console.log(zone, 'walking', on, 'spin', JSON.stringify(await ev('__spin(3)')));
  if (mode === 'limit') console.log(zone, '900 m limit', JSON.stringify(await ev('__ab(2950)')));
}
ws.close(); process.exit(0);
