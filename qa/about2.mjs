// can the long version list be scrolled with a finger
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=1', 'mid'); const { ev, sleep, send, shot } = p;
await ev(`document.querySelector('#about summary').click()`); await sleep(1200);
const q = `(()=>{const out=[]; for(const e of [document.querySelector('#about'),...document.querySelectorAll('#about *')]) if(e.scrollHeight>e.clientHeight+2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) out.push([e.tagName+'.'+e.className, Math.round(e.scrollTop), e.scrollHeight, e.clientHeight]); return out})()`;
console.log('before', JSON.stringify(await ev(q)));
await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 230, y: 650, id: 1 }] });
for (let i = 1; i <= 10; i++) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 230, y: 650 - i * 30, id: 1 }] }); await sleep(30); }
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(1500);
console.log('after ', JSON.stringify(await ev(q))); await shot('about-scrolled');
await p.close(); process.exit(0);
