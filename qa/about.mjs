// the list of versions under About, on a phone and on its side
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=1', 'mid'); const { ev, sleep, shot } = p;
for (const size of ['mid', 'land']) {
  await p.size(size); await sleep(700);
  await ev(`document.querySelector('#about').open = false`); await ev(`document.querySelector('#about summary').click()`); await sleep(1200);
  console.log(size, JSON.stringify(await ev(`(()=>{const a=document.querySelector('#about'); const r=[...a.querySelectorAll('*')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height); return {open:a.open, box:[Math.min(...r.map(x=>x.left)), Math.min(...r.map(x=>x.top)), Math.max(...r.map(x=>x.right)), Math.max(...r.map(x=>x.bottom))].map(Math.round), screen:[innerWidth,innerHeight], first: a.innerText.slice(0,260)}})()`)));
  await shot(`about-${size}`);
}
await p.close(); process.exit(0);
