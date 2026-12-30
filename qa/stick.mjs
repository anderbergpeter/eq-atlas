// does one stand still after letting go of the stick, alone and after a second finger has looked round
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=0', 'mid'); const { ev, sleep, send } = p;
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
await ev(`atlas.go('commons')`); await sleep(5000); await ev(`atlas.ui.hide(); document.querySelector('#b-walk').click()`); await sleep(4000);
const s = await ev(`(()=>{const r=document.querySelector('#stick').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]})()`);
const state = () => ev(`[+atlas.walk.pos.x.toFixed(1), +atlas.walk.pos.z.toFixed(1), JSON.stringify(atlas.walk.stick)]`);
const trial = async (name, act) => { await act(); await sleep(400); const a = await state(); await sleep(1500); const b = await state(); console.log(name, 'moved after release:', +Math.hypot(b[0] - a[0], b[1] - a[1]).toFixed(1), 'stick', b[2]); };
await trial('one finger on the stick ', async () => { await touch('touchStart', [[...s, 1]]); await touch('touchMove', [[s[0], s[1] - 44, 1]]); await sleep(1500); await touch('touchEnd', []); });
await trial('second finger looks, both lift together', async () => { await touch('touchStart', [[...s, 1]]); await touch('touchMove', [[s[0], s[1] - 44, 1]]); await sleep(600); await touch('touchStart', [[s[0], s[1] - 44, 1], [300, 300, 2]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[s[0], s[1] - 44, 1], [300 - i * 12, 300, 2]]); await sleep(40); } await touch('touchEnd', []); });
await trial('second finger lifts first, then the stick', async () => { await touch('touchStart', [[...s, 1]]); await touch('touchMove', [[s[0], s[1] - 44, 1]]); await sleep(600); await touch('touchStart', [[s[0], s[1] - 44, 1], [300, 300, 2]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[s[0], s[1] - 44, 1], [300 - i * 12, 300, 2]]); await sleep(40); } await touch('touchEnd', [[300 - 96, 300, 2]]); await sleep(300); await touch('touchEnd', [[s[0], s[1] - 44, 1]]); });
await p.close(); process.exit(0);
