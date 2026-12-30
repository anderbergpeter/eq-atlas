// what a figure costs: arrive at it, then time forced frames with and without the figures, on each graphics level. node qa/models.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 2048, height: 999, deviceScaleFactor: 1.25, mobile: false });
// the sharp picture: does it come when one stands still before a figure, go at the first move, and what does the switch cost
const snap = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
const read = (from) => ev(`(()=>{ const g=window.__g.slice(${from}); let changes=[], worstAt=null; for(let i=1;i<g.length;i++){ if(g[i][1]!==g[i-1][1]) changes.push({ atMs:Math.round(g[i][0]-g[0][0]), w:g[i-1][1]+'>'+g[i][1], gapMs:Math.round(g[i][0]-g[i-1][0]), nextGapMs:g[i+1]?Math.round(g[i+1][0]-g[i][0]):null }) } const d=g.slice(1).map((v,i)=>v[0]-g[i][0]).sort((a,b)=>a-b); return JSON.stringify({ sizeNow:g.at(-1)?.[1], changes:changes.slice(0,6), medianGap:Math.round(d[d.length>>1]), worstGap:Math.round(d.at(-1)) }) })()`);
for (const q of (process.env.QS || '-2,-1,0').split(',')) {
  await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=' + q + '&open&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
  for (const who of (process.argv[2] || 'lord-nagafen,derakor-the-vindicator,gorenaire').split(',')) {
    await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ui.hide(); window.__g=[]; if(!window.__rec){ window.__rec=1; const c=A.r.domElement; const tick=(t)=>{ window.__g.push([t,c.width]); if(window.__g.length>6000) window.__g.splice(0,3000); requestAnimationFrame(tick) }; requestAnimationFrame(tick) } await M.go(e); let f; for(let i=0;i<200;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } window.__g=[]; await s(5000); return 1 })()`);
    console.log(`q=${q}`, who, 'at rest', await read(0)); await snap(`sharp-${q}-${who}`);
    await ev('window.__g=[]'); await mouse('mousePressed', 900, 400); for (let i = 1; i <= 25; i++) { await mouse('mouseMoved', 900 + i * 8, 400); await sleep(40); }
    const moving = await ev('window.__g.at(-1)[1]'); await snap(`moving-${q}-${who}`); await mouse('mouseReleased', 1100, 400); await sleep(3500);
    console.log(`q=${q}`, who, 'drag then rest (width while moving ' + moving + ')', await read(0));
  }
}
ws.close(); process.exit(0);
