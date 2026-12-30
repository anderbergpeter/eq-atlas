// what costs when running on foot: the app's own loop, timed part by part; then each part switched off in turn. node qa/perfwalk.mjs run|parts
import fs from 'node:fs';
const mode = process.argv[2] || 'run';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
// the same window as the player's: 2048 x 999 at 125 %
await send('Emulation.setDeviceMetricsOverride', { width: 2048, height: 999, deviceScaleFactor: 1.25, mobile: false });
await send('Page.bringToFront');
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=' + (process.env.Q ?? '-1') + '&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev('(()=>{ window.__W=[]; const c=atlas.r.domElement; const t=()=>{ window.__W.push(c.width); requestAnimationFrame(t) }; requestAnimationFrame(t); return 1 })()');
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await ev(`(()=>{ const A=atlas, g=A.r.getContext(), x=g.getExtension('WEBGL_debug_renderer_info'); window.__ext=g.getExtension('EXT_disjoint_timer_query_webgl2'); return JSON.stringify({ gpu:g.getParameter(x.UNMASKED_RENDERER_WEBGL), quality:A.quality, drawn:[g.drawingBufferWidth,g.drawingBufferHeight], timer:!!window.__ext }) })()`));
// time every part of a frame
await ev(`(()=>{ const A=atlas, acc=window.__acc={};
  const wrap=(o,name,label)=>{ if(!o||typeof o[name]!=='function') return; const f=o[name].bind(o); o[name]=(...a)=>{ const t=performance.now(); const r=f(...a); acc[label]=(acc[label]||0)+performance.now()-t; return r } };
  wrap(A.rig,'update','walking and camera'); wrap(A.terrain,'update','ground: pick tiles'); wrap(A.plants,'update','plants: pick'); wrap(A.structs,'update','buildings: pick'); wrap(A.mobs,'update','monsters'); wrap(A.shadows,'update','shadows (send)'); wrap(A.r,'render','draw calls (all)'); wrap(A.post,'finish','after effects'); wrap(A.labels,'update','name labels'); wrap(A.ui,'tick','interface');
  const F=A.frame.bind(A); window.__rec=[]; let last=0; A.frame=(dt)=>{ const now=performance.now(); for(const k in acc) delete acc[k]; A.r.info.reset(); const t0=performance.now(); F(dt); const cpu=performance.now()-t0; if(window.__on) window.__rec.push({ gap:last?now-last:0, cpu, parts:{...acc}, calls:A.r.info.render.calls, tris:A.r.info.render.triangles }); last=now }; return 1 })()`);
const SPOTS = { 'Greater Faydark (forest)': ['gfaydark', 0.0], 'East Commonlands (grass)': ['ecommons', 1.57], 'North Ro (desert)': ['nro', 3.14] };
const stand = async (zone) => ev(`(async()=>{ const A=atlas, o=A.W.zones['${zone}'].off; A.ground(); if(A.mode!=='world') await A.leave(); A.rig.setFree(false); const x=o[0], z=o[1]; A.rig.fly(x,z,120,{dur:0}); await new Promise(r=>setTimeout(r,2500)); await Q.stand('${zone}', [x, A.land(x,z), z], {world:true, wait:3000}); atlas.walk._gate=()=>{}; return Q.pos().zone })()`);
if (mode === 'run') {
  for (const [name, [zone, yaw]] of Object.entries(SPOTS)) {
    console.log(name, 'at', await stand(zone)); await sleep(4000);
    await ev(`(()=>{ window.__rec=[]; window.__on=true; const W=atlas.walk; W.yaw=${yaw}; let mark=W.p.clone(), when=performance.now(); window.__steer=setInterval(()=>{ const n=performance.now(); if(n-when>600){ if(W.p.distanceTo(mark)<6) W.yaw+=1.1; mark.copy(W.p); when=n } },100); window.__p0=W.p.clone(); return 1 })()`);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ShiftLeft', key: 'Shift', windowsVirtualKeyCode: 16, modifiers: 8 });
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyW', key: 'W', windowsVirtualKeyCode: 87, modifiers: 8 });
    await sleep(20000);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyW', key: 'W', windowsVirtualKeyCode: 87 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'ShiftLeft', key: 'Shift', windowsVirtualKeyCode: 16 });
    console.log(name, await ev(`(()=>{ window.__on=false; clearInterval(window.__steer); const R=window.__rec.slice(3); const q=(a,p)=>{ const s=[...a].sort((x,y)=>x-y); return +s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(1) }; const sum=R.reduce((s,r)=>s+r.gap,0); const parts={}; for(const r of R) for(const k in r.parts) (parts[k]??=[]).push(r.parts[k]);
      const mean=(a)=>+(a.reduce((s,x)=>s+x,0)/R.length).toFixed(2); const slow=R.filter(r=>r.gap>50);
      const blame={}; for(const r of slow){ const top=Object.entries(r.parts).sort((a,b)=>b[1]-a[1])[0]; const k= top && top[1]>r.gap*0.3 ? top[0] : (r.cpu<r.gap*0.4?'outside the frame code (graphics card or other work)':'spread'); blame[k]=(blame[k]||0)+1 }
      return JSON.stringify({ moved:Math.round(atlas.walk.p.distanceTo(window.__p0)), frames:R.length, fps:+(1000*R.length/sum).toFixed(1), gap:{median:q(R.map(r=>r.gap),.5), p95:q(R.map(r=>r.gap),.95), worst:q(R.map(r=>r.gap),1)}, over50ms:slow.length, cpu:{median:q(R.map(r=>r.cpu),.5), p95:q(R.map(r=>r.cpu),.95), worst:q(R.map(r=>r.cpu),1)}, drawCalls:q(R.map(r=>r.calls),.5), triangles:q(R.map(r=>r.tris),.5), msPerFrame:Object.fromEntries(Object.entries(parts).map(([k,a])=>[k,[mean(a), q(a,1)]]).sort((a,b)=>b[1][0]-a[1][0])), slowBecause:blame }) })()`));
  }
}
if (mode === 'parts') {
  const VIEWS = { 'East Commonlands (grass)': ['ecommons', 1.57], 'Greater Faydark (forest)': ['gfaydark', 0.0] };
  for (const [name, [zone, yaw]] of Object.entries(VIEWS)) {
    await stand(zone); await ev(`(()=>{ atlas.walk.yaw=${yaw}; atlas.walk.pitch=0; return 1 })()`); await sleep(9000);
    console.log(name, await ev(`(async()=>{ const A=atlas, r=A.r, g=r.getContext(), px=new Uint8Array(4); r.setAnimationLoop(null);
      const P=A.plants, one=()=>{ const t=performance.now(); r.info.reset(); A.frame(1/600); g.bindFramebuffer(g.FRAMEBUFFER,null); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); return performance.now()-t };
      const med=(a)=>[...a].sort((x,y)=>x-y)[a.length>>1];
      const hide=(objs)=>{ const l=[]; for(const o of objs) o?.traverse?.((m)=>{ if(m.isMesh||m.isPoints||m.isLine||m.isSprite){ l.push([m,m.layers.mask]); m.layers.set(7) } }); return ()=>{ for(const [m,k] of l) m.layers.mask=k } };
      const swap=(o,k,v)=>{ const old=o[k]; o[k]=v; return ()=>{ o[k]=old } };
      const terr=()=>A.scene.children.filter(o=>o!==P.group && !Object.values(A.structs.live?.values?Object.fromEntries(A.structs.live):{}).some(e=>e.group===o));
      const structs=()=>[...A.structs.live.values()].map(e=>e.group);
      const ground=()=>{ const t=A.terrain; const l=[]; for(const e of (t.tiles?.values?.()??[])) l.push(e.mesh||e.m||e.group); return l.filter(Boolean) };
      const W=()=>[r.domElement.width, r.domElement.height];
      const tests={
        'grass off': ()=>hide([P.gr.m]),
        'all trees and plants off': ()=>hide([P.group]),
        'far tree pictures off': ()=>hide(P.imps.map(i=>i.m)),
        'near trees and bushes off': ()=>hide(Object.values(P.meshes).map(e=>e.m)),
        'shadow pass off': ()=>swap(A.shadows,'update',()=>{}),
        'buildings off': ()=>hide(structs()),
        'ground off': ()=>hide(ground()),
        'water off': ()=>hide([A.ocean, A.lakes]),
        'sky and clouds off': ()=>hide([A.sky, A.clouds]),
        'after effects off': ()=>swap(A.post,'finish',()=>{}),
        'half as many pixels each way': ()=>{ const [w,h]=W(); r.setSize(w>>1,h>>1,false); A.post.resize(w>>1,h>>1,0,false); return ()=>{ r.setSize(w,h,false); A.post.resize(w,h,0,false) } },
        'graphics Medium instead of Very low': ()=>{ A.setQuality(2); for(let i=0;i<20;i++) one(); return ()=>{ A.setQuality(0); for(let i=0;i<20;i++) one() } },
      };
      for(let i=0;i<60;i++) one();
      const out=[]; const all=[];
      for(const [k,on] of Object.entries(tests)){ const a=[], b=[]; let calls=0, tris=0, c0=0, t0=0;
        for(let round=0;round<5;round++){ for(let i=0;i<8;i++) one(); for(let i=0;i<25;i++) a.push(one()); c0=r.info.render.calls; t0=r.info.render.triangles; const off=on(); await new Promise(x=>setTimeout(x,120)); for(let i=0;i<8;i++) one(); for(let i=0;i<25;i++) b.push(one()); calls=r.info.render.calls; tris=r.info.render.triangles; off(); await new Promise(x=>setTimeout(x,120)); }
        all.push(med(a)); out.push([k, +med(a).toFixed(1), +med(b).toFixed(1), +(med(a)-med(b)).toFixed(1), c0, calls, +(t0/1e6).toFixed(2), +(tris/1e6).toFixed(2)]) }
      return '\\n  ms per frame as it is: '+med(all).toFixed(1)+'\\n  part | with | without | saved ms | draw calls | million triangles\\n'+out.map(o=>'  '+o[0]+' | '+o[1]+' | '+o[2]+' | '+o[3]+' | '+o[4]+'>'+o[5]+' | '+o[6]+'>'+o[7]).join('\\n') })()`));
  }
}
console.log('picture widths seen', await ev('(()=>{ const m={}; for(const w of window.__W) m[w]=(m[w]||0)+1; return JSON.stringify(m) })()'));
ws.close(); process.exit(0);
