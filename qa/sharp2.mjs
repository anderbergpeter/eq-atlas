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
// slow turning: does it flicker? and a figure behind a wall: does it sharpen for nothing?
const load = async () => { await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=-2&open&r=' + Date.now() }); await sleep(2000); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev(`(()=>{ window.__g=[]; const c=atlas.r.domElement; const t=(n)=>{ window.__g.push([n,c.width]); if(window.__g.length>6000) window.__g.splice(0,3000); requestAnimationFrame(t) }; requestAnimationFrame(t); return 1 })()`); };
const go = (who) => ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ui.hide(); await M.go(e); let f; for(let i=0;i<200;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(3000); return 1 })()`);
const toggles = () => ev(`(()=>{ const g=window.__g; let n=0; for(let i=1;i<g.length;i++) if(g[i][1]!==g[i-1][1]) n++; return n })()`);
await load(); await go('lord-nagafen');
for (const [name, step, pause, count] of [['one point every 0.1 s', 1, 100, 40], ['three points, then still 0.8 s', 3, 800, 6], ['one point every 0.6 s', 1, 600, 8]]) {
  await ev('window.__g=[]'); let x = 700; await mouse('mousePressed', x, 400); for (let i = 0; i < count; i++) { x += step; await mouse('mouseMoved', x, 400); await sleep(pause); } await mouse('mouseReleased', x, 400); await sleep(1500);
  console.log(name, 'changes of sharpness:', await toggles());
}
for (const who of ['lord-nagafen', 'derakor-the-vindicator', 'king-tormax', 'lady-vox', 'trakanon']) {
  await go(who);
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); const f=M.out.get(e); const F=f.pos.clone(), h=f.h; const zone=e.zone;
    for(const R of [h*2.2, h*3.5]) for(let i=0;i<12;i++){ const a=i*Math.PI/6, x=F.x+Math.sin(a)*R, z=F.z+Math.cos(a)*R; await Q.stand(zone, [x, F.y+1, z], {world:true, wait:500}); if(!W.ground || Math.abs(W.p.y-F.y)>h) continue; W.yaw=Math.atan2(-(F.x-W.p.x), -(F.z-W.p.z)); W.pitch=0.1; await Q.frames(2); await Q.draw(300); await s(1500);
      const c=A.cam, d=F.clone(); d.y+=h*.6; const dir=d.sub(c.position); const len=dir.length(); const hidden = !(await W.sees({ origin:c.position.clone(), direction:dir.clone().normalize() }, len-Math.min(6,h*.4))); const big = M.seen(c, A.fr);
      if(hidden && big){ window.__why={ R:Math.round(R), dist:Math.round(len) }; return JSON.stringify({ found:true, R:Math.round(R), dist:Math.round(len), seen:big.name, width:A.r.domElement.width, sharp:A.sharp }) } }
    return JSON.stringify({ found:false }) })()`);
  console.log(who, 'behind a wall:', r); if (r?.includes?.('true')) await snap('wall-' + who);
}
ws.close(); process.exit(0);
