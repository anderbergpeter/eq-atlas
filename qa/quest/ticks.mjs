import { page, PORT, BASE } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.ev(`localStorage.removeItem('norrath-quests')`); await P.go('#quest/bard-epic');
const S = `(() => { const p = document.querySelector('#panel'); return JSON.stringify({ line: p.querySelector('.ticks')?.innerText, next: p.querySelector('[data-d="1"]')?.textContent, on: p.querySelector('li.on')?.dataset.step ?? 0, done: [...p.querySelectorAll('li.done')].map((l) => +l.dataset.step).join(','), stored: localStorage.getItem('norrath-quests') }); })()`;
const tick = (Q, n) => Q.ev(`(async () => { document.querySelector('#panel [data-tick="${n}"]').click(); await new Promise((r) => setTimeout(r, 250)); })()`);
const clickB = (Q, sel) => Q.ev(`(async () => { const b = document.querySelector('#panel ${sel}'); if (!b) return 'no ' + ${JSON.stringify(sel)}; b.click(); await new Promise((r) => setTimeout(r, 400)); return 'ok'; })()`);
console.log('start', await P.ev(S));
for (const n of [1, 2, 3]) await tick(P, n); console.log('ticked 1-3', await P.ev(S));
await P.go('#quest/bard-epic'); console.log('reload', await P.ev(S));
await clickB(P, '[data-d="1"]'); console.log('go on', await P.ev(S));
await clickB(P, '.ticks [data-clear]'); console.log('clear', await P.ev(S));
await clickB(P, '.ticks [data-undo]'); console.log('undo', await P.ev(S));
// close the card and open it again after Clear: is Undo still offered?
await clickB(P, '.ticks [data-clear]'); await P.ev(`document.querySelector('#panel [data-all]').click()`); await P.sleep(800); console.log('book', await P.ev(`document.querySelector('#panel .links').innerText.replace(/\\s+/g,' ').slice(0,80)`));
await clickB(P, '[data-q="bard-epic"]'); await P.sleep(800); console.log('again', await P.ev(S));
await clickB(P, '.ticks [data-undo]'); await tick(P, 30); console.log('ticked 30 too', await P.ev(S));
await P.ev(`document.querySelector('#panel [data-all]').click()`); await P.sleep(800); console.log('book', await P.ev(`document.querySelector('#panel .links').innerText.replace(/\\s+/g,' ').slice(0,80)`));
await clickB(P, '[data-q="bard-epic"]'); await P.sleep(600);
// two tabs
const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json(); const Q = await page(t.webSocketDebuggerUrl); await Q.size(1280, 720); await Q.go('#quest/bard-epic');
console.log('B open', await Q.ev(S));
await tick(P, 5); await Q.sleep(600); console.log('A ticks 5, B shows', await Q.ev(S));
await tick(Q, 6); await P.sleep(600); console.log('B ticks 6, A shows', await P.ev(S));
await clickB(P, '.ticks [data-clear]'); await Q.sleep(600); console.log('A clears, B shows', await Q.ev(S));
await tick(Q, 7); await P.sleep(600); console.log('B ticks 7, A shows', await P.ev(S));
// another quest ticked in B must survive a write in A
await Q.ev(`atlas.ui.quests.open('cleric-epic')`); await Q.sleep(900); await tick(Q, 1); await tick(P, 8); console.log('both quests kept', await P.ev(`localStorage.getItem('norrath-quests')`));
await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`);
// junk in storage, and storage that refuses
await P.ev(`localStorage.setItem('norrath-quests', '{"bard-epic":"x","cleric-epic":[1,2]}')`); await P.go('#quest/bard-epic'); console.log('junk', await P.ev(S));
await P.ev(`localStorage.setItem('norrath-quests', 'not json')`); await P.go('#quest/bard-epic'); console.log('not json', await P.ev(S));
await P.ev(`Storage.prototype.setItem = () => { throw new Error('full'); }; 1`); await tick(P, 1); await tick(P, 2); console.log('refuses', await P.ev(S));
await P.go(); await P.ev(`localStorage.removeItem('norrath-quests')`);
P.done();
