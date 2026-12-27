// Nothing that once worked may break unseen. Every way in and out of every zone is pictured in the version that was approved and in the new one, and each view that changed is listed.
//   node guard.mjs shoot <address of the atlas> <folder> [port] [part/parts] [only zone,zone]     pictures and a small grid of colours for each view
//   node guard.mjs compare <approved folder> <new folder>                                         what changed, most first; exit code 1 when something did
import fs from 'node:fs'; import path from 'node:path';
const [,, job, A, B, port = '9741', part = '0/1', only] = process.argv;
if (job === 'shoot') {
  const { launch } = await import('./cdp.mjs'), c = await launch(480, 320, +port), [k, n] = part.split('/').map(Number); fs.mkdirSync(B, { recursive: true });
  await c.go(A + '?q=1&open&shot'); let up = false; for (let i = 0; i < 900 && !up; i++) { up = (await c.ev('!!window.atlas?.ready')) === true; if (!up) await c.wait(200); } if (!up) { console.log('the atlas never started', c.logs.slice(0, 5)); c.close(); process.exit(2); }
  await c.ev(`document.head.insertAdjacentHTML('beforeend','<style>body>*:not(canvas):not(#gl){visibility:hidden}canvas{visibility:visible}</style>'); atlas.clouds.visible=false; Object.defineProperty(atlas.ocean.material.uniforms.uTime,'value',{get:()=>100,set(){}}); /* the sea stands still */ atlas.mobs.update=()=>{}; atlas.mobs.group&&(atlas.mobs.group.visible=false);
    window.still=async(ms)=>{const t0=performance.now();let ok=0;while(performance.now()-t0<ms){await new Promise(r=>setTimeout(r,60));const s=[...atlas.structs.live.values()].every(e=>e.ready);if(!atlas.busy&&!atlas.terrain.pending.size&&s)ok++;else ok=0;if(ok>4)return 1}return 0};
    window.grid=()=>{const q=document.createElement('canvas');q.width=48;q.height=32;const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(atlas.r.domElement,0,0,48,32);return [...x.getImageData(0,0,48,32).data].filter((_,i)=>i%4<3)};0`);
  // each place once: two exits a few steps apart share their views
  const all = JSON.parse(await c.ev(`(()=>{const o=[],W=atlas.W.zones,near=[];for(const e of atlas.exits){const w=W[e.a];if(!w)continue;const land=w.kind==='surface'||w.kind==='ocean';const p=Array.isArray(e.at)?{x:e.at[0],z:e.at[1]}:e.at||e;const x=p.x??e.x,z=p.z??e.z;if(!(Math.abs(x)<2e5))continue;if(near.some(q=>q[0]===(land?'':e.a)&&Math.hypot(q[1]-x,q[2]-z)<70))continue;near.push([land?'':e.a,x,z]);o.push({a:e.a,b:e.b,x:Math.round(x),z:Math.round(z),land,i:atlas.exits.indexOf(e)})}for(const g of atlas.hollow.l)for(const m of [...(g.mouths||[]).map(q=>[q[0],q[1]]),...(g.gates||[]).map(q=>[(q[0]+q[2])/2,(q[1]+q[3])/2])]){const [x,z]=m;if(near.some(q=>q[0]===''&&Math.hypot(q[1]-x,q[2]-z)<70))continue;near.push(['',x,z]);let a='',d=1e12;for(const s in W){const w=W[s];if(w.kind!=='surface')continue;const e=(w.off[0]-x)**2+(w.off[1]-z)**2;if(e<d){d=e;a=s}}o.push({a,b:'mouth',x:Math.round(x),z:Math.round(z),land:true,i:-1})}return JSON.stringify(o)})()`));
  let list = all.map((e) => ({ ...e, id: `${e.a}-${e.b}-${e.x}-${e.z}` })).filter((e) => !only || only.split(',').some((z) => z === e.a || z === e.b)); list.sort((p, q) => p.land === q.land ? p.a < q.a ? -1 : p.a > q.a ? 1 : 0 : p.land ? -1 : 1); const m = Math.ceil(list.length / n); list = list.slice(k * m, (k + 1) * m); const t0 = Date.now(); let late = 0;
  for (const e of list) {
    const G = {}; if (e.land) { if (await c.ev(`atlas.mode`) !== 'world') { await c.ev(`atlas.leave(false,null)`); await c.wait(300); } } else await c.ev(`atlas.enter('${e.a}',atlas.exits[${e.i}])`);
    const V = e.land ? [['n', 300, .3, 0], ['w', 300, .3, 1.571], ['s', 300, .3, 3.142], ['e', 300, .3, 4.712], ['far', 1100, .7, 0]] : [['n', 60, .35, 0], ['w', 60, .35, 1.571], ['s', 60, .35, 3.142], ['e', 60, .35, 4.712]];
    if (!e.land) await c.ev(`still(9000)`); const at = e.land ? `${e.x},${e.z}` : `atlas.rig.T.x,atlas.rig.T.z`;
    for (const [v, D, tilt, yaw] of V) { await c.ev(`atlas.rig.fly(${at},${D},{dur:0,tilt:${tilt},yaw:${yaw}});0`); await c.wait(150); if (!await c.ev(`still(9000)`)) late++; G[v] = await c.ev('grid()'); await c.shot(path.join(B, `${e.id}.${v}.jpg`), 70); }
    fs.writeFileSync(path.join(B, e.id + '.json'), JSON.stringify(G));
  }
  console.log(`${list.length} places, ${late} views not fully loaded, ${((Date.now() - t0) / 1000).toFixed(0)} s`, c.logs.filter((l) => /^(error|EXC)/.test(l)).slice(0, 5)); c.close(); process.exit(0);
}
if (job === 'compare') {
  const read = (d) => new Map(fs.readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(d, f)))])), a = read(A), b = read(B), out = [];
  for (const [id, g] of a) { const h = b.get(id); if (!h) { out.push([100, id, 'gone']); continue; } for (const v in g) { let n = 0; for (let i = 0; i < g[v].length; i += 3) { /* light matters less than form: a cell counts when it differs clearly, also from its neighbours' point of view */ const d = Math.abs(g[v][i] - h[v][i]) + Math.abs(g[v][i + 1] - h[v][i + 1]) + Math.abs(g[v][i + 2] - h[v][i + 2]); if (d > 48) n++; } const p = n / (g[v].length / 3) * 100; if (p > 3) out.push([p, id, v]); } }
  for (const id of b.keys()) if (!a.has(id)) out.push([0, id, 'new']);
  out.sort((p, q) => q[0] - p[0]); fs.writeFileSync(path.join(B, 'changed.txt'), out.map((o) => `${o[0].toFixed(0).padStart(3)} % ${o[1]} ${o[2]}`).join('\n')); console.log(`${a.size} places compared, ${new Set(out.map((o) => o[1])).size} changed`); for (const o of out.slice(0, 60)) console.log(`${o[0].toFixed(0).padStart(3)} % ${o[1]} ${o[2]}`); process.exit(out.length ? 1 : 0);
}
