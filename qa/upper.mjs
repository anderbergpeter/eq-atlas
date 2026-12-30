// click the visible upper body of a figure that stands behind a parapet
const { ev, go, tap } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await go('emperor-crush');
for (const deg of [0, 45, 180]) for (const up of [0, 8, 14]) {
  const at = await ev(`(async()=>{const a=atlas,e=a.mobs.goal,f=a.mobs.out.get(e); a.ui.hide(); a.rig.release(); const c=a.rig.cam,p=f.pos,mid=p.y+f.h*.5,g=${deg}*Math.PI/180; c.position.set(p.x+Math.sin(g)*60,p.y+f.h*.75,p.z+Math.cos(g)*60); const d={x:p.x-c.position.x,y:mid-c.position.y,z:p.z-c.position.z},l=Math.hypot(d.x,d.y,d.z); a.rig.free={yaw:Math.atan2(-d.x,-d.z),pitch:Math.asin(d.y/l),v:c.position.clone().set(0,0,0)}; await new Promise(r=>setTimeout(r,700)); const v=p.clone(); v.y=mid; v.project(c); return {x:Math.round((v.x+1)/2*innerWidth),y:Math.round((1-v.y)/2*innerHeight)}})()`);
  await tap(at.x, at.y - up); await sleep(900);
  console.log(JSON.stringify({ deg, pixelsAboveMiddle: up, facts: await ev(`(()=>{const p=document.querySelector('#panel'); return p.hidden?null:p.textContent.trim().slice(1,30)})()`) }));
  await ev(`atlas.ui.hide()`); await sleep(500);
}
process.exit(0);
