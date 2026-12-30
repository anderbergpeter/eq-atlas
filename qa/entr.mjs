// every zone entrance, one sign after the other: jump about it for traps, picture it from inside its zone, walk through.
// node qa/entr.mjs [from] [count]     results: qa/entr.jsonl, pictures: qa/pics/entr/
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(HERE, 'pics', 'entr'), LOG = process.env.LOG || path.join(HERE, 'entr.jsonl'); fs.mkdirSync(DIR, { recursive: true });
const [from = '0', count = '999'] = process.argv.slice(2);
let ws, id = 0; const pend = new Map();
const connect = async () => { const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } }; };
const send = (method, params = {}, ms = 240000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { pend.delete(i); r({ timeout: true }); }, ms); pend.set(i, (d) => { clearTimeout(t); r(d); }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js, ms) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }, ms); if (r.timeout) return { err: 'timeout' }; if (r.result?.exceptionDetails) return { err: (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text).slice(0, 300) }; return r.result?.result?.value; };
const load = async () => { await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await new Promise((r) => setTimeout(r, 1200)); for (let i = 0; i < 300; i++) { if ((await ev('!!window.atlas?.ready')) === true) break; await new Promise((r) => setTimeout(r, 300)); } await ev(fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8')); };
await connect(); await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
const gateSrc = fs.readFileSync(path.join(HERE, 'gate.js'), 'utf8');

// ---- in the page: the entrance of one sign
const look = `async (I) => {
  const a = atlas, W = a.walk, e = a.exits[I], Z = a.W.zones, under = (s) => Z[s].kind === 'under' || (Z[s].kind === 'plane' && s !== 'airplane');
  const same = a.exits.filter((x) => x.a === e.a && x.b === e.b && x.k !== 'boat'), nth = same.indexOf(e);
  const backs = a.exits.filter((x) => x.a === e.b && x.b === e.a && x.k !== 'boat').sort((p, q) => Math.hypot(p.x - e.x, p.z - e.z) - Math.hypot(q.x - e.x, q.z - e.z)); const f = backs[0];
  const g = (e.gates || []).find((x) => x.box) || null, inn = (e.gates || []).find((x) => x.in)?.in;
  const C = g ? [(g.box[0] + g.box[3]) / 2, g.box[1], (g.box[2] + g.box[5]) / 2] : [e.x, e.y, e.z];
  const gated = !!(e.gates || []).length || under(e.a) || under(e.b) || !f;
  const out = { i: I, a: e.a, b: e.b, k: e.k, nth, gated, sign: Q.local(e.a, [e.x, e.y, e.z]).map(Math.round), at: Q.local(e.a, C).map(Math.round) };
  // a place inside one's own zone, away from the line
  const inward = async (s, sg, other) => { let ux = Z[s].off[0] - Z[other].off[0], uz = Z[s].off[1] - Z[other].off[1]; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
    await Q.stand(s, [sg.x, sg.y, sg.z], { world: true, wait: 1800 }); const g0 = W._gate; W._gate = () => {}; let best = null;
    for (const t of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.14]) { const vx = ux * Math.cos(t) - uz * Math.sin(t), vz = ux * Math.sin(t) + uz * Math.cos(t); const r = await Q.plan([sg.x + vx * 90, null, sg.z + vz * 90], { D: 6, max: 2500, tol: 12, drop: 14 }); const end = r.path[r.path.length - 1], d = end ? Math.hypot(end[0] - sg.x, end[2] - sg.z) : 0; if (!best || d > best.d + 15) best = { d, end }; if (d > 60) break; }
    W._gate = g0; return best?.end || [sg.x, sg.y, sg.z]; };
  let start;
  if (!gated) start = await inward(e.a, e, e.b); else { start = inn ? inn.slice(0, 3) : [e.x, e.y, e.z]; await Q.stand(e.a, start, { world: true, wait: 1800 }); }
  out.start = Q.local(e.a, start).map(Math.round);
  // ---- jump about the entrance
  const gate0 = W._gate; W._gate = () => {}; const traps = [], seen = new Set(); let tried = 0, checks = 0;
  const hill = () => { const h = W.land(W.p.x, W.p.z, W.p.y); return h > W.p.y + 4; };
  const put = async (x, y, z, yaw) => { W.rung = null; W.p.set(x, y + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = yaw; await Q.frames(10); };
  const escape = async () => { const p0 = W.p.clone(); let far = 0; for (let k = 0; k < 16 && far < 14; k++) { W.p.copy(p0); W.v.set(0, 0, 0); W.safe = p0.clone(); W.yaw = k * Math.PI / 8 * (k % 2 ? 1 : 1); for (let n = 0; n < 50; n++) await Q.frames(1, ['KeyW', ...(n % 22 < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); } W.p.copy(p0); W.v.set(0, 0, 0); return Math.round(far); };
  const t0 = performance.now();
  for (const R of [0, 8, 16, 26, 38]) for (let j = 0; j < (R ? 10 : 1); j++) {
    if (performance.now() - t0 > 100000 || traps.length >= 4) break;
    const th = j * Math.PI / 5 + R, x = C[0] + Math.cos(th) * R, z = C[2] + Math.sin(th) * R; await Q.gather(x, z, 24);
    const fl = Math.max(W.floor(x, z, C[1] + 10), W.land(x, z, C[1])); if (!(fl > C[1] - 30 && fl < C[1] + 16)) continue;
    for (let k = 0; k < 8; k++) {
      await put(x, fl, z, k * Math.PI / 4); if (!W.ground || hill()) continue; const s0 = W.p.clone(); tried++;
      for (let t = 0; t < 48; t++) await Q.frames(1, ['KeyW', ...(t % 22 < 5 ? ['Space'] : [])]);
      for (let t = 0; t < 30; t++) await Q.frames(1);
      const u = hill(), low = s0.y - W.p.y, head = W.over(W.p.x, W.p.z, W.p.y + .5)[0] - W.p.y;
      if (!(u || low > 7 || (!W.ground && !W.swim) || head < 5.5) || W.swim) continue;
      const key = Math.round(W.p.x / 8) + ',' + Math.round(W.p.z / 8) + ',' + Math.round(W.p.y / 6); if (seen.has(key) || checks > 40) continue; seen.add(key); checks++;
      const end = W.p.clone(), far = await escape();
      if (far < 14) traps.push({ from: [s0.x, s0.y, s0.z].map((v) => Math.round(v * 10) / 10), yaw: k * 45, end: [end.x, end.y, end.z].map((v) => Math.round(v * 10) / 10), local: Q.local(e.a, [end.x, end.y, end.z]).map(Math.round), far, head: Math.round(head * 10) / 10, fell: Math.round(low), under: u });
    }
  }
  W._gate = gate0; out.tried = tried; out.traps = traps;
  // ---- the picture: from the start, toward the line
  await Q.stand(e.a, start, { world: true, wait: 300 }); W.from = e; const gate1 = W._gate; W._gate = () => {};
  let dx = C[0] - W.p.x, dz = C[2] - W.p.z; if (Math.hypot(dx, dz) < 4 && f) { dx = Z[e.b].off[0] - Z[e.a].off[0]; dz = Z[e.b].off[1] - Z[e.a].off[1]; }
  W.yaw = Math.atan2(-dx, -dz); W.pitch = 0; await Q.frames(6); await Q.draw(1800); W._gate = gate1;
  window.__e = { out, e, f, nth, start, gated };
  return out;
}`;
const walk = `async (GATE) => {
  const { out, e, f, nth, start, gated } = window.__e, a = atlas, W = a.walk, Z = a.W.zones;
  if (gated) { const g = new (Object.getPrototypeOf(async () => {}).constructor)('ARG', GATE); const r = await g([e.a, e.b, 'start', String(nth), '4']);
    return { zoned: r.zoned, in: r.in, miss: r.miss && { left: r.miss.left, dy: r.miss.dy, at: r.miss.at }, arrived: r.arrived?.local?.map(Math.round), arrivedZone: r.arrived?.zone, freeAfter: r.freeAfter, walked: r.walked }; }
  // out of doors with no zoning: walk to a place well inside the other zone
  let ux = Z[e.b].off[0] - Z[e.a].off[0], uz = Z[e.b].off[1] - Z[e.a].off[1]; const l = Math.hypot(ux, uz) || 1;
  await Q.stand(e.b, [f.x, f.y, f.z], { world: true, wait: 1800 }); const g0 = W._gate; W._gate = () => {}; let goal = [f.x, f.y, f.z], best = 0;
  for (const t of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4]) { const vx = (ux * Math.cos(t) - uz * Math.sin(t)) / l, vz = (ux * Math.sin(t) + uz * Math.cos(t)) / l; const r = await Q.plan([f.x + vx * 90, null, f.z + vz * 90], { D: 6, max: 2500, tol: 12, drop: 14 }); const end = r.path[r.path.length - 1], d = end ? Math.hypot(end[0] - f.x, end[2] - f.z) : 0; if (d > best + 15) { best = d; goal = end; } if (d > 60) break; }
  W._gate = g0; await Q.stand(e.a, start, { world: true, wait: 1800 });
  const traj = [], up = W.update.bind(W); let tn = 0; W.update = (d) => { up(d); if (tn++ % 6 === 0) traj.push([+(W.p.x - Z[e.a].off[0]).toFixed(1), +(W.p.y - Z[e.a].y).toFixed(1), +(W.p.z - Z[e.a].off[1]).toFixed(1)]); }; const r = await Q.go(goal, { D: 8, max: 60000, tries: 4, tol: 14, ytol: 30, drop: 14 }); W.update = up;
  return { traj, goal: [goal[0] - Z[e.a].off[0], goal[1] - Z[e.a].y, goal[2] - Z[e.a].off[1]], r: r.r, total: r.total, left: r.left, dy: r.dy, at: r.at && { zone: r.at.zone, local: r.at.local.map(Math.round) }, end: Q.pos().zone, fell: r.log.flatMap((x) => x.ev || []).filter((x) => x.fell).map((x) => x.fell), sign_gap: Math.round(Math.hypot(e.x - f.x, e.z - f.z)) };
}`;

await load();
const ids = await ev("atlas.exits.map((e, i) => [e, i]).filter(([e]) => e.k !== 'boat' && e.k !== 'portal' && (!"+JSON.stringify(process.env.PAIRS || '')+" || "+JSON.stringify(process.env.PAIRS || '')+".split(',').includes(e.a + ':' + e.b))).map(([e, i]) => i)");
const done = new Set(fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l).i) : []);
let n = 0;
for (const i of ids.slice(+from, +from + +count)) {
  if (done.has(i)) continue;
  const t0 = Date.now(); let r = await ev(`(${look})(${i})`, 300000);
  if (!r || r.err) { r = { i, err: r?.err || 'none' }; await load(); }
  else {
    const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); if (s.result) fs.writeFileSync(path.join(DIR, `${String(i).padStart(3, '0')}-${r.a}-${r.b}.jpg`), Buffer.from(s.result.data, 'base64'));
    const w = await ev(`(${walk})(${JSON.stringify(gateSrc)})`, 240000); r.walk = w; if (!w || w.err) await load();
  }
  r.s = Math.round((Date.now() - t0) / 1000); fs.appendFileSync(LOG, JSON.stringify(r) + '\n'); console.log(i, r.a, r.b, r.err || '', 'traps', r.traps?.length, 'walk', JSON.stringify(r.walk)?.slice(0, 120), r.s + 's');
  if (++n % 25 === 0) await load();
}
ws.close(); process.exit(0);
