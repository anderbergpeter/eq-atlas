import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go('#quest/bard-epic/3'); await P.sleep(5000);
const S = `(() => { const p = document.querySelector('#panel'); return (p.hidden ? 'no card' : p.querySelector('h2')?.textContent) + ' ' + location.hash; })()`;
console.log('before', await P.ev(S));
const click = async (x, y) => { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await P.sleep(150); await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await P.sleep(80); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); await P.sleep(2500); };
await click(765, 345); console.log('click figure', await P.ev(S)); await P.shot('click-fig');
console.log(await P.ev(`(async () => { const b = document.querySelector('#panel [data-quests] [data-q]'); b?.click(); await new Promise((r) => setTimeout(r, 1000)); return b ? 'back to quest' : 'no quest list'; })()`), await P.ev(S));
await P.press('Escape', 'Escape', 27); await P.sleep(1500); console.log('Esc', await P.ev(S), await P.ev('atlas.mode + " " + Math.round(atlas.rig.D)'));
P.done();
