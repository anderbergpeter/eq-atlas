// quest lists on cards, Back in the browser, bookmarks, fast clicking
import { page } from './lib.mjs';
const P = await page(); const part = process.argv[2], [w, h] = [+(process.argv[3] || 1280), +(process.argv[4] || 720)]; await P.size(w, h);
const S = `(() => { const p = document.querySelector('#panel'), A = atlas; return JSON.stringify({ card: p.hidden ? '-' : p.querySelector('h2')?.textContent, on: p.querySelector('li.on')?.dataset.step ?? 0, hash: location.hash, hist: history.length, mode: A.mode, at: A.zoneIn, T: [A.rig.T.x, A.rig.T.z].map(Math.round), D: Math.round(A.rig.D) }); })()`;
const settle = async () => { await P.sleep(800); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(150); await P.sleep(600); };
const type = (t) => P.ev(`(async () => { const i = document.querySelector('#q'); i.focus(); i.value = ${JSON.stringify(t)}; i.dispatchEvent(new Event('input')); await new Promise((r) => setTimeout(r, 900)); document.querySelector('#hits button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return 1; })()`);
const card = `document.querySelector('#panel').innerText.replace(/\\s+/g, ' ')`;
if (part === 'cards') {
  for (const name of ['Lord Nagafen', 'Lady Vox', 'Baldric Slezaf', "Nagafen's Lair", 'Plane of Fear', 'Lake Rathetear']) { await P.go(); await type(name); await settle(); await P.sleep(800);
    console.log(name, '::', await P.ev(`(() => { const p = document.querySelector('#panel'), d = p.querySelector('[data-quests]'); return p.hidden ? 'no card' : p.querySelector('h2')?.textContent + ' | ' + (d ? d.innerText.replace(/\\s+/g, ' ') : 'NO QUEST BOX') + ' | rest ' + p.innerText.length; })()`));
    await P.shot(`cardq-${name.replace(/\W+/g, '-')}-${w}`);
    const r = await P.ev(`(async () => { const b = document.querySelector('#panel [data-quests] [data-q]'); if (!b) return 'none'; const t = b.innerText.replace(/\\s+/g, ' '); b.scrollIntoView({ block: 'center' }); b.click(); await new Promise((r) => setTimeout(r, 1200)); return t; })()`);
    console.log('  opens', r, await P.ev(S)); }
}
if (part === 'back') {
  await P.go(); await P.go('#quest/bard-epic/2'); await settle(); console.log('bookmark', await P.ev(S)); await P.shot(`bookmark-${w}`);
  for (let i = 0; i < 3; i++) { await P.ev(`document.querySelector('#panel [data-d="1"]').click()`); await settle(); console.log('next', await P.ev(S)); }
  for (let i = 0; i < 4; i++) { await P.ev(`history.back()`); await settle(); console.log('browser back', await P.ev(S)); }
  await P.ev(`history.forward()`); await settle(); console.log('forward', await P.ev(S));
}
if (part === 'fast') {
  await P.go('#quest/bard-epic/1'); await settle();
  await P.ev(`(async () => { for (let i = 0; i < 9; i++) { document.querySelector('#panel [data-d="1"]').click(); await new Promise((r) => setTimeout(r, 120)); } })()`); await settle(); console.log('9 x next fast', await P.ev(S)); await P.shot(`fast-${w}`);
  await P.ev(`(async () => { for (const n of [20, 3, 28, 7]) { document.querySelector('#panel .num[data-n="' + n + '"]').click(); await new Promise((r) => setTimeout(r, 80)); } })()`); await settle(); console.log('jumps', await P.ev(S)); await P.shot(`jumps-${w}`);
  await P.ev(`(async () => { atlas.ui.quests.open('cleric-epic', 2); atlas.ui.quests.open('monk-epic', 3); })()`); await settle(); console.log('two opens', await P.ev(S));
  await P.ev(`document.querySelector('#panel [data-d="1"]').click(); document.querySelector('#panel ${w > 820 ? '.x' : '[data-shut]'}').click(); 1`); await settle(); console.log('next then close', await P.ev(S));
}
P.done();
