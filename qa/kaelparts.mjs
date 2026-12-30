// what a figure costs: arrive at it, then time forced frames with and without the figures, on each graphics level. node qa/models.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 2048, height: 999, deviceScaleFactor: 1.25, mobile: false });
for (const who of (process.argv[2] || 'derakor-the-vindicator,king-tormax').split(',')) {
  await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=-1&open&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
  console.log(who, await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ui.hide(); await M.go(e); let f; for(let i=0;i<200;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(5000);
    const r=A.r, g=r.getContext(), px=new Uint8Array(4); r.setAnimationLoop(null); const T=g.getExtension('EXT_disjoint_timer_query_webgl2');
    const one=async()=>{ const q=g.createQuery(); g.beginQuery(T.TIME_ELAPSED_EXT,q); r.info.reset(); A.frame(1/60); g.endQuery(T.TIME_ELAPSED_EXT); g.bindFramebuffer(g.FRAMEBUFFER,null); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); for(let i=0;i<300;i++){ await s(2); if(g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE)) break } const v=g.getQueryParameter(q,g.QUERY_RESULT)/1e6; g.deleteQuery(q); return v };
    const med=(a)=>[...a].sort((x,y)=>x-y)[a.length>>1];
    const hide=(objs)=>{ const l=[]; for(const o of objs) o?.traverse?.((m)=>{ if(m.isMesh||m.isPoints||m.isLine||m.isSprite){ l.push([m,m.layers.mask]); m.layers.set(7) } }); return ()=>{ for(const [m,k] of l) m.layers.mask=k } };
    const swap=(o,k,v)=>{ const old=o[k]; o[k]=v; return ()=>{ o[k]=old } };
    const structs=()=>[...A.structs.live.values()].map(x=>x.group);
    const ground=()=>[...(A.terrain.tiles?.values?.()??[])].map(x=>x.mesh||x.m||x.group).filter(Boolean);
    const figs=()=>[...M.out.values()].map(v=>v.mesh);
    const tests={ 'buildings off':()=>hide(structs()), 'ground off':()=>hide(ground()), 'trees and plants off':()=>hide([A.plants.group]), 'water and sky off':()=>hide([A.ocean,A.lakes,A.sky,A.clouds]), 'figures off':()=>hide(figs()), 'shadow pass off':()=>swap(A.shadows,'update',()=>{}), 'after effects off':()=>swap(A.post,'finish',()=>{}),
      'half as many pixels each way':()=>{ const w=r.domElement.width,h=r.domElement.height; r.setSize(w>>1,h>>1,false); A.post.resize(w>>1,h>>1,0,false); return ()=>{ r.setSize(w,h,false); A.resize(); r.setAnimationLoop(null) } } };
    for(let i=0;i<40;i++) await one(); await s(2000);
    const out=[], all=[];
    for(const [k,on] of Object.entries(tests)){ const a=[], b=[]; let t0,t1,c0,c1; for(let n=0;n<4;n++){ for(let i=0;i<5;i++) await one(); for(let i=0;i<15;i++) a.push(await one()); t0=r.info.render.triangles; c0=r.info.render.calls; const off=on(); for(let i=0;i<5;i++) await one(); for(let i=0;i<15;i++) b.push(await one()); t1=r.info.render.triangles; c1=r.info.render.calls; off(); }
      all.push(med(a)); out.push('  '+k+' | '+med(a).toFixed(1)+' | '+med(b).toFixed(1)+' | '+(med(a)-med(b)).toFixed(1)+' | '+c0+'>'+c1+' | '+(t0/1e6).toFixed(2)+'>'+(t1/1e6).toFixed(2)) }
    return JSON.stringify({ zone:e.zone, mode:A.mode, level:A.level, size:r.domElement.width+'x'+r.domElement.height, structures:structs().length, tiles:ground().length, asItIs:+med(all).toFixed(1) })+String.fromCharCode(10)+'  part | with | without | saved ms | draw calls | million triangles'+String.fromCharCode(10)+out.join(String.fromCharCode(10)) })()`));
  const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/kael-${who}.jpg`, Buffer.from(p.result.data, 'base64'));
}
ws.close(); process.exit(0);
