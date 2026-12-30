// the other news in 0.1.25, on a phone: the zone name as a button, "Also here", and views that were turned past walls
const fs = await import('node:fs');
const { ev, send, go, tap, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (n) => fs.writeFileSync(new URL(`./pics/${n}.jpg`, import.meta.url), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).result.data, 'base64'));
const panel = () => ev(`(()=>{const p=document.querySelector('#panel'); return p.hidden?null:p.textContent.trim().slice(1,40)})()`);
const btn = () => ev(`(()=>{const b=document.querySelector('#herename'); if(!b||b.hidden) return null; const r=b.getBoundingClientRect(); return r.width?{x:r.x+r.width/2,y:r.y+r.height/2,text:b.textContent.trim(),h:Math.round(r.height)}:null})()`);
for (const mob of ['cekenar', 'lendiniara-the-keeper', 'hangnail', 'lord-gorelik']) {
  await go(mob); const s = await state(); const o = { mob, goal: s.goal, dist: s.dist }; await shot(`v-${mob}`);
  await ev('atlas.ui.hide()'); await sleep(500); const b = await btn(); o.button = b && b.text + ' h' + b.h;
  if (b) { await tap(b.x, b.y); await sleep(900); o.opens = await panel(); o.spill = await ev(`(()=>{const p=document.querySelector('#panel'); return [...p.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length})()`); if (mob === 'cekenar') await shot('v-zonecard'); const b2 = await btn(); if (b2) { await tap(b2.x, b2.y); await sleep(900); o.closes = (await panel()) === null; } }
  if (mob === 'lord-gorelik') { await ev(`atlas.ui.mob(atlas.mobs.goal)`); await sleep(600); const other = await ev(`(()=>{const b=document.querySelector('#panel [data-mob]'); if(!b) return null; b.scrollIntoView({block:'center'}); const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,id:b.dataset.mob}})()`); if (other) { await sleep(400); await tap(other.x, other.y); await sleep(6000); const t = await state(); o.alsoHere = { asked: other.id, went: t.goal, dist: t.dist, panel: await panel() }; } }
  console.log(JSON.stringify(o));
}
process.exit(0);
