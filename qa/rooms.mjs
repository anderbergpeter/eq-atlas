import { phone } from './phone.mjs';
const p = await phone('https://anderbergpeter.github.io/eq-atlas/atlas/?q=0&open', 'mid'); await p.sleep(3000);
console.log(JSON.stringify(await p.ev(`(()=>{const l=atlas.mobs.list; const c={}; for(const e of l){const k=typeof e.room+':'+(e.room===true||e.room>0?'yes':e.room); c[k]=(c[k]||0)+1} return {total:l.length, room:c, open:l.filter(e=>e.open).length, sample: l.slice(0,3).map(e=>[e.id,e.room,e.open])}})()`)));
await p.close(); process.exit(0);
