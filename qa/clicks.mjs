// does a click on a named open its facts exactly when one can see it? The figure is shown or not by taking it away and comparing pictures.
// DESK=1 node clicks.mjs   (NAMED="id,id" to choose)
const fs = await import('node:fs');
const { ev, send, go, tap } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (x, y) => (await send('Page.captureScreenshot', { format: 'png', clip: { x: x - 9, y: y - 9, width: 18, height: 18, scale: 1 } })).result.data;
const differ = (a, b) => ev(`(async()=>{const px=async(d)=>{const i=await createImageBitmap(await (await fetch('data:image/png;base64,'+d)).blob()).catch(()=>null); if(!i) return null; const c=new OffscreenCanvas(i.width,i.height).getContext('2d'); c.drawImage(i,0,0); return c.getImageData(0,0,i.width,i.height).data}; const A=await px('${a}'),B=await px('${b}'); if(!A||!B) return -1; let n=0; for(let k=0;k<A.length;k+=4) if(Math.abs(A[k]-B[k])+Math.abs(A[k+1]-B[k+1])+Math.abs(A[k+2]-B[k+2])>40) n++; return n/(A.length/4)})()`);
await ev(`document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.remove()`);
const list = (process.env.NAMED || 'lich-of-miragul,soblohg,lord-gorelik,venril-sathir,emperor-crush,najena').split(',');
const sum = { checks: 0, seenOpened: 0, hiddenShut: 0, throughWalls: [], seenButShut: [], unclear: 0 };
for (const mob of list) {
  await go(mob);
  for (const R of [22, 60]) for (let k = 0; k < 8; k++) {
    const at = await ev(`(async()=>{const a=atlas,e=a.mobs.goal,f=a.mobs.out.get(e); if(!f) return null; a.ui.hide(); a.rig.release(); const c=a.rig.cam, p=f.pos, mid=p.y+f.h*.5, g=${k}*Math.PI/4;
      c.position.set(p.x+Math.sin(g)*${R}, p.y+f.h*.75, p.z+Math.cos(g)*${R}); const d={x:p.x-c.position.x,y:mid-c.position.y,z:p.z-c.position.z}, l=Math.hypot(d.x,d.y,d.z);
      a.rig.free={yaw:Math.atan2(-d.x,-d.z),pitch:Math.asin(d.y/l),v:c.position.clone().set(0,0,0)}; await new Promise(r=>setTimeout(r,700));
      const v=p.clone(); v.y=mid; v.project(c); return {x:Math.round((v.x+1)/2*innerWidth), y:Math.round((1-v.y)/2*innerHeight), front:v.z<1, far:Math.round(c.position.distanceTo(p))}})()`);
    if (!at || !at.front || at.x < 20 || at.y < 70 || at.x > (process.env.DESK ? 1260 : 370) || at.y > (process.env.DESK ? 620 : 700)) continue;
    const with1 = await shot(at.x, at.y); await ev(`atlas.mobs.N.group.visible=false`); await sleep(350); const without = await shot(at.x, at.y); await ev(`atlas.mobs.N.group.visible=true`); await sleep(350); const with2 = await shot(at.x, at.y);
    const share = await differ(with1, without), noise = await differ(with1, with2);
    if (share < 0 || noise > .15 || (share > .05 && share < .3)) { sum.unclear++; continue; }
    const under = await ev(`(()=>{const el=document.elementFromPoint(${at.x},${at.y}); return el.tagName + (el.tagName==='CANVAS'?'':' ' + el.textContent.trim().slice(0,40))})()`);
    const seen = share >= .3; await tap(at.x, at.y); await sleep(900);
    const opened = await ev(`(()=>{const p=document.querySelector('#panel'); return !p.hidden && p.textContent.includes(atlas.mobs.goal.name)})()`);
    sum.checks++; const where = { mob, R, deg: k * 45, far: at.far };
    if (seen && opened) sum.seenOpened++; else if (!seen && !opened) sum.hiddenShut++; else if (!seen) sum.throughWalls.push(where); else sum.seenButShut.push(where);
    const head = await ev(`(()=>{const p=document.querySelector('#panel'); return p.hidden?null:p.textContent.trim().slice(0,30)})()`);
    await ev(`atlas.ui.hide()`); await sleep(450);
    if (seen !== opened) { console.log(JSON.stringify({ mob, R, deg: k * 45, share: Math.round(share * 100) / 100, opened, under, head })); const zoom = (await send('Page.captureScreenshot', { format: 'png', clip: { x: at.x - 30, y: at.y - 30, width: 60, height: 60, scale: 6 } })).result.data; fs.writeFileSync(new URL(`./pics/zoom-${mob}-${R}-${k * 45}.png`, import.meta.url), Buffer.from(zoom, 'base64')); await ev(`{let m=document.createElement('div'); m.id='qamark'; m.style.cssText='position:fixed;left:${at.x-14}px;top:${at.y-14}px;width:26px;height:26px;border:2px solid red;z-index:9999;pointer-events:none'; document.body.append(m)}`); await sleep(250); const full = (await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).result.data; fs.writeFileSync(new URL(`./pics/click-${mob}-${R}-${k * 45}.jpg`, import.meta.url), Buffer.from(full, 'base64')); await ev(`document.querySelector('#qamark').remove()`); }
  }
  await ev(`atlas.rig.free=null`);
}
console.log(JSON.stringify(sum));
process.exit(0);
