// the named moved in 0.1.30 and a set of giants: fly to each on a phone, picture it, report its height and whether it is on screen
import fs from 'node:fs'; import path from 'node:path';
import { phone, PICS } from './phone.mjs';
const rows = (j) => Array.isArray(j) ? j : j.named || j.list;
const { execSync } = await import('node:child_process');
const old = rows(JSON.parse(execSync('git show ba0f503a:atlas/named/named.json', { maxBuffer: 1e8 }))), now = rows(JSON.parse(fs.readFileSync('atlas/named/named.json', 'utf8')));
const moved = now.filter((e) => { const o = old.find((x) => x.id === e.id); return o && JSON.stringify([o.loc, o.stand]) !== JSON.stringify([e.loc, e.stand]); }).map((e) => e.id);
const giants = now.filter((e) => /giant|cyclops/i.test((e.race || '') + ' ' + e.model) || /^(cazel|timbur|gornit)|nightfall-giant|howlingbear/.test(e.id)).map((e) => e.id);
const pick = process.argv[2] === 'giants' ? ['cazel', 'timbur-the-tiny', 'gornit', 'nightfall-giant', 'eldak-howlingbear', ...giants.filter((_, i) => i % Math.ceil(giants.length / 9) === 0)] : moved;
const ids = process.argv[2] === 'all' ? giants.slice(+process.argv[3], +process.argv[3] + +process.argv[4]) : [...new Set(pick)].filter((i) => now.some((e) => e.id === i));
console.log('moved', moved.length, 'giants in data', giants.length, 'now', ids.length);
const p = await phone('http://localhost:8141/atlas/?q=1&open', 'mid'); const { ev, sleep, shot } = p;
for (const id of ids) {
  const r = await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(!e) return {gone:true}; atlas.ui.hide(); const t0=performance.now(); await M.go(e); await s(800); let f; while(performance.now()-t0<30000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(200) } await s(2200); f=M.out.get(e); if(!f||!f.mesh) return {notOut:true, mode:atlas.mode}; const c=atlas.cam; c.updateMatrixWorld(); const pr=(k)=>{const v=f.pos.clone(); v.y+=f.h*k; v.project(c); return [Math.round((v.x+1)*innerWidth/2), Math.round((1-v.y)*innerHeight/2)]}; const mid=pr(.5); const panel=document.querySelector('#panel'); const pt=panel.hidden?innerHeight:panel.getBoundingClientRect().top; return {h:+f.h.toFixed(1), at:[f.pos.x,f.pos.y,f.pos.z].map(Math.round), mid, visible: mid[0]>0&&mid[0]<innerWidth&&mid[1]>0&&mid[1]<pt, camDist: Math.round(c.position.distanceTo(f.pos))} })()`);
  await shot(`n31-${id}`); console.log(id, JSON.stringify(r));
}
if (p.errors.length) console.log('page errors: ' + p.errors.slice(0, 5).join(' | ').slice(0, 500));
await p.close(); process.exit(0);
