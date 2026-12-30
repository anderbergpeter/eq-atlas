// entrances the walk test did not get through: try again with a finer route finder. PAIRS=a:b D=4 node qa/finer.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
const load = async () => { await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); };
const D0 = new Map(fs.readFileSync(process.env.RUN || 'qa/entr-0165.jsonl', 'utf8').split('\n').filter((l) => l.trim()).map(JSON.parse).map((d) => [d.a + ':' + d.b, d]));
fs.mkdirSync('qa/pics/finer', { recursive: true });
await load();
for (const pair of process.env.PAIRS.split(',')) {
  const d = D0.get(pair); const [a, b] = pair.split(':'); const s = d.walk.traj[0], g = d.walk.goal;
  const t0 = Date.now(); await ev(`(()=>{ const W=atlas.walk, up=W.update.bind(W); window.__u=[]; window.__up=W.update; let prev=null, was=false; W.update=(d)=>{ up(d); const p=W.p; const c=W.over(p.x,p.z,p.y+.5)[0]-p.y; const low=c<5.3; if(low&&!was&&__u.length<8) __u.push({from:prev, to:[p.x,p.y,p.z].map(v=>Math.round(v*10)/10), ceil:Math.round(c*10)/10, soil:W.soil, land:Math.round(W.land(p.x,p.z,p.y)*10)/10}); was=low; prev=[p.x,p.y,p.z].map(v=>Math.round(v*10)/10); }; return 1 })()`);
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, Z=A.W.zones['${a}']; const P=(p)=>[p[0]+Z.off[0], p[1]+Z.y, p[2]+Z.off[1]];
    await Q.stand('${a}', P(${JSON.stringify(s)}), { world: true, wait: 1800 }); const g0=W._gate; W._gate=()=>{};
    const r=await Q.go(P(${JSON.stringify(g)}), { D: ${+process.env.D || 4}, max: 200000, tries: 6, tol: 14, ytol: 30, drop: 14 }); W._gate=g0; await Q.draw(1500);
    return { r: r.r, left: r.left, dy: r.dy, total: r.total, at: Q.pos(), goal: P(${JSON.stringify(g)}).map(Math.round), me: [W.p.x,W.p.y,W.p.z].map(Math.round), fell: r.log.flatMap((x)=>x.ev||[]).filter((x)=>x.fell).map((x)=>x.fell) }; })()`);
  console.log(pair, JSON.stringify(r), Math.round((Date.now() - t0) / 1000) + 's');
  const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); if (sh.result) fs.writeFileSync(`qa/pics/finer/${a}-${b}.jpg`, Buffer.from(sh.result.data, 'base64'));
  console.log(JSON.stringify(await ev('__u'))); await load();
}
ws.close(); process.exit(0);
