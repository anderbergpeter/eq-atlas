// QA-028 at 320 wide and QA-029: walking with a card open, the position line against About, the cross over a scrolled card
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=0', 'se'); const { ev, sleep, shot } = p;
const box = (s) => `(()=>{const e=document.querySelector('${s}'); if(!e) return null; const r=e.getBoundingClientRect(); return r.width&&!e.hidden&&getComputedStyle(e).display!=='none'?[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]:null})()`;
const over = (a, b) => a && b && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
await ev(`atlas.go('commons')`); await sleep(5000); await ev('atlas.ui.hide()'); await sleep(600);
console.log('320 wide: More', JSON.stringify(await ev(box('#b-more'))), 'footer', JSON.stringify(await ev(box('footer'))), 'screen', await ev('[innerWidth,innerHeight]')); await shot('r31-bar-320');
for (const size of ['se', 'mid']) {
  await p.size(size); await sleep(800);
  await ev(`document.querySelector('#b-walk').click()`); await sleep(3500);
  const line = await ev(box('#here')), loc = await ev(box('#hereloc')), about = await ev(box('#about summary'));
  console.log(size, 'position line', JSON.stringify(loc), 'About', JSON.stringify(about), 'overlap', !!over(loc, about)); await shot(`r31-walk-${size}`);
  await ev(`atlas.ui.zone('commons')`); await sleep(900); const note = await ev(box('#note')), panel = await ev(box('#panel')), stick = await ev(box('#stick'));
  console.log(size, 'walking + card: hint over card', !!over(note, panel), 'card over stick', !!over(panel, stick), JSON.stringify({ note, panel, stick })); await shot(`r31-card-${size}`);
  await ev(`atlas.ui.hide(); document.querySelector('#b-walk').click()`); await sleep(1500);
}
await p.size('mid'); await ev(`atlas.ui.mob(atlas.mobs.find('lord-nagafen'))`); await sleep(1200); await ev(`document.querySelector('#panel').scrollTop=260`); await sleep(500); await shot('r31-scrolled');
console.log('scrolled card: text under the cross', JSON.stringify(await ev(`(()=>{const x=document.querySelector('#panel .x'); const r=x.getBoundingClientRect(); const hit=[]; const w=document.createTreeWalker(document.querySelector('#panel'),NodeFilter.SHOW_TEXT); let n; while(n=w.nextNode()){ if(x.contains(n)||!n.textContent.trim()) continue; const g=document.createRange(); g.selectNodeContents(n); for(const t of g.getClientRects()) if(Math.min(t.right,r.right)-Math.max(t.left,r.left)>2&&Math.min(t.bottom,r.bottom)-Math.max(t.top,r.top)>2) hit.push(n.textContent.trim().slice(0,30)) } return hit})()`)));
await p.close(); process.exit(0);
