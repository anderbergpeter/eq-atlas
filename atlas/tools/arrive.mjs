// Every way in and out that loads another zone, walked through with the page's own walker: node tools/arrive.mjs [part/of, as 1/4] [name ...]
// One has to land in the right zone, on a floor, outside the line one came through, turned away from it, and with room ahead: whoever keeps the key down
// for five seconds must not go straight out again, nor stand with the nose in a wall. A=address of the atlas, PORT=for the browser. Ends with 0 when all is well.
import { launch } from './cdp.mjs';
const A = process.env.A || 'http://127.0.0.1:8139/atlas/', args = process.argv.slice(2), part = (/^\d+\/\d+$/.test(args[0]) ? args.shift() : '1/1').split('/').map(Number), T0 = Date.now();
const PAGE = String.raw`window.requestPointerLock=()=>{};Element.prototype.requestPointerLock=()=>{};window.zz=(ms)=>new Promise(r=>setTimeout(r,ms));
window.around=async(s)=>{const a=atlas,W=a.walk,Z=a.W.zones,V3=W.p.constructor,out=[],tap=(e)=>/^(skyshrinecobaltscar|cobaltscarskyshrine)$/.test(e.a+e.b),mid=(g)=>g.box?[(g.box[0]+g.box[3])/2,g.box[1],(g.box[2]+g.box[5])/2]:g.at?[(g.at[0]+g.at[3])/2,g.at[1],(g.at[2]+g.at[5])/2]:null,pass=W.pass;
const sky=(e)=>e.a==='airplane'||e.b==='airplane';/* nobody walks there: one flies up, or is taken */const ins=a.exits.filter(e=>e.b===s&&e.k!=='boat'&&!tap(e)&&!sky(e)),outs=a.exits.filter(e=>e.a===s&&e.k!=='boat'&&!tap(e)&&!sky(e));
const go=async(e,gi)=>{const r={way:e.a+' > '+e.b+(gi?'#'+gi:''),bad:[]};out.push(r);const g=e.gates?.[gi],m=g&&mid(g)||[e.x,e.y,e.z];
 /* to the zone one goes from */const ka=Z[e.a].kind,inner=ka==='under'||ka==='plane';W.stop();if(inner){if(a.zoneIn!==e.a){if(a.mode!=='world')await a.leave(false,null);await a.enter(e.a)}}else if(a.mode!=='world')await a.leave(false,e);
 for(let i=0;i<100&&a.busy;i++)await zz(50);await W.start({x:m[0],y:m[1],z:m[2],yaw:0});for(let i=0;i<60&&(W.hold||a.busy);i++)await zz(50);if(!W.on){r.bad.push('could not be set down at the line');return}
 W.glide=null;W.p.set(m[0],m[1]+.5,m[2]);await pass.call(W,e);for(let i=0;i<100&&(W.hold||a.busy);i++)await zz(50);
 const kb=Z[e.b].kind,want=kb==='under'||kb==='plane'?e.b:null;if(want?a.zoneIn!==want:a.mode!=='world'){r.bad.push('in the wrong zone: '+a.mode+' '+a.zoneIn);return}
 const p=W.p,o=Z[e.b],loc=(q)=>[q.x-o.off[0],q.y-o.y,q.z-o.off[1]].map(v=>Math.round(v)).join(' '),at=new V3().copy(p),L=W._exits().filter(q=>!tap(q));r.at=loc(p);r.yaw=+W.yaw.toFixed(2);if(L.some(q=>W._at(q,p)))r.in=1;
 /* the line one would go back through */let back=null,bd=1e9;for(const q of a.exits)if(q.a===e.b&&q.b===e.a)for(const h of q.gates?.length?q.gates:[{}]){const c=mid(h)||[q.x,q.y,q.z],d=Math.hypot(c[0]-p.x,c[2]-p.z);if(d<bd){bd=d;back=c}}r.line=Math.round(bd);
 const F=[-Math.sin(W.yaw),-Math.cos(W.yaw)];if(back&&bd<150&&bd>6){const t=(F[0]*(p.x-back[0])+F[1]*(p.z-back[2]))/bd;r.turn=+t.toFixed(2);if(t<-.1)r.bad.push('turned towards the line')}
 let gone='';W.pass=(q)=>{gone||=q.b;};W.glide=null;const K=a.rig.keys;K.clear();/* stands still for a second */for(let i=0;i<30;i++){W.update(1/30);if(i%10===0)await zz(0)}r.sink=+(at.y-p.y).toFixed(1);if(r.sink>6&&!W.swim)r.bad.push('falls '+r.sink);if(gone)r.bad.push('goes out again by standing there, to '+gone);
 const t0=new V3().copy(p);let far=0;gone='';K.add('KeyW');for(let i=0;i<150&&!gone;i++){W.update(1/30);far=Math.max(far,Math.hypot(p.x-t0.x,p.z-t0.z));if(i%10===0)await zz(0)}K.clear();r.far=Math.round(far);if(gone){r.to=gone;r.bad.push((gone===e.a?'goes back out':'goes on to '+gone)+' after '+r.far+' ft ahead')}if(far<12)r.bad.push('a wall ahead, '+r.far+' ft');r.fell=Math.round(t0.y-p.y);W.pass=pass};
 for(const e of[...ins,...outs]){const n=Math.max(1,e.gates?.length||0);for(let i=0;i<n;i++)try{await go(e,i)}catch(x){W.pass=pass;out.at(-1).bad.push('fault: '+x.message)}}W.stop();return JSON.stringify(out)};1`;
const c = await launch(900, 600, +(process.env.PORT || 9747)); let bad = 0, n = 0;
try {
  await c.go(A + '?q=0'); for (let i = 0; i < 400 && await c.ev('!!window.atlas?.ready&&!!atlas.exits') !== true; i++) await c.wait(100); await c.ev(PAGE);
  let all = JSON.parse(await c.ev(`JSON.stringify([...new Set(atlas.exits.filter(e=>e.k!=='boat').map(e=>e.b).filter(b=>['under','plane'].includes(atlas.W.zones[b]?.kind)))].sort())`)); if (args.length) all = all.filter((z) => args.includes(z)); else all = all.filter((_, i) => i % part[1] === part[0] - 1);
  for (const z of all) { const r = await c.ev(`around(${JSON.stringify(z)})`); let l; try { l = JSON.parse(r); } catch { bad++; console.log('!!', z, 'no answer', String(r).slice(0, 200)); continue; } for (const q of l) { n++; if (q.bad.length) bad++; if (q.bad.length || process.env.ALL) console.log(q.bad.length ? '!!' : 'ok', q.way.padEnd(28), q.bad.join('; '), '|', q.at ?? '', 'yaw', q.yaw, 'line', q.line, 'turn', q.turn, 'ahead', q.far); } }
} finally { await c.close?.(); }
console.log(`${n} ways in and out tried in ${Math.round((Date.now() - T0) / 1000)} s, ${bad} wrong`); process.exit(bad ? 1 : 0);
