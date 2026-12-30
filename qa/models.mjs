// what a figure costs: arrive at it, then time forced frames with and without the figures, on each graphics level. node qa/models.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 2048, height: 999, deviceScaleFactor: 1.25, mobile: false });
for (const who of (process.argv[2] || 'lord-nagafen,derakor-the-vindicator,gorenaire').split(',')) {
  await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=-1&open&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
  console.log(who, await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ui.hide(); await M.go(e); let f; for(let i=0;i<200;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(4000);
    const r=A.r, g=r.getContext(), px=new Uint8Array(4); r.setAnimationLoop(null);
    const T=g.getExtension('EXT_disjoint_timer_query_webgl2');
    const one=async()=>{ const q=g.createQuery(); g.beginQuery(T.TIME_ELAPSED_EXT,q); r.info.reset(); A.frame(1/60); g.endQuery(T.TIME_ELAPSED_EXT); g.bindFramebuffer(g.FRAMEBUFFER,null); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); for(let i=0;i<200;i++){ await s(2); if(g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE)) break } const v=g.getQueryParameter(q,g.QUERY_RESULT)/1e6; g.deleteQuery(q); return v };
    const med=(a)=>[...a].sort((x,y)=>x-y)[a.length>>1];
    const hide=()=>{ const l=[]; for(const v of M.out.values()) v.mesh?.traverse((m)=>{ if(m.isMesh||m.isSkinnedMesh){ l.push([m,m.layers.mask]); m.layers.set(7) } }); return ()=>{ for(const [m,k] of l) m.layers.mask=k } };
    let tri=0; const seen=new Set(); f?.mesh?.traverse((m)=>{ if(m.geometry){ const G=m.geometry; tri += (G.index?G.index.count:G.attributes.position.count)/3 * (m.isInstancedMesh?m.count:1) } });
    const rows=[];
    for(const lv of [-1,0,2,4,-1,4]){ A.setQuality(lv); A.locked=true; for(let i=0;i<40;i++) await one(); await s(2500); for(let i=0;i<40;i++) await one();
      const a=[], b=[]; let t0=0,t1=0;
      for(let k=0;k<8;k++){ for(let i=0;i<4;i++) await one(); for(let i=0;i<15;i++) a.push(await one()); t0=r.info.render.triangles; const off=hide(); for(let i=0;i<4;i++) await one(); for(let i=0;i<15;i++) b.push(await one()); t1=r.info.render.triangles; off(); }
      rows.push({ level:lv, size:r.domElement.width+'x'+r.domElement.height, with:+med(a).toFixed(1), without:+med(b).toFixed(1), figureMs:+(med(a)-med(b)).toFixed(1), tris:Math.round(t0/1000)+'k', figureTris:Math.round((t0-t1)/1000)+'k' }) }
    A.setQuality(0);
    return JSON.stringify({ name:e.name, modelTris:Math.round(tri), shown:!!f?.mesh?.visible, rows }) })()`));
  const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/model-${who}.jpg`, Buffer.from(p.result.data, 'base64'));
}
ws.close(); process.exit(0);
