// does a window that is left alone lower its own graphics? Without focus, then with focus; then what standing still costs
import { ev, measure, out, start, stop, sleep, send, metrics } from './perf.mjs';
const state = () => ev(`({quality: atlas.quality, saved: localStorage.getItem('norrath-gfx'), frameMs: +atlas.ft.toFixed(1), hasFocus: document.hasFocus()})`);
const watch = async (label, focus) => { await ev(`localStorage.clear()`); await send('Page.navigate', { url: 'about:blank' }); await sleep(1000); await start(); await ev(`document.hasFocus = () => ${focus}`); const t = [await state()]; for (let i = 0; i < 5; i++) { await sleep(15000); t.push(await state()); } out({ label, every15s: t.map((s) => `q${s.quality} ${s.frameMs}ms saved=${s.saved}`) }); };
await start(); await watch('window NOT in focus, nothing touched', false); await watch('window in focus, nothing touched', true);
out(await measure('standing still at Medium, in focus', 8));
await stop(); process.exit(0);
