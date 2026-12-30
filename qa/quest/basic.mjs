// the ordinary search and cards, also with a quest card open first
import { page } from './lib.mjs';
const P = await page(); const [w, h] = [+(process.argv[2] || 1280), +(process.argv[3] || 720)]; await P.size(w, h);
const settle = async () => { await P.sleep(1500); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(150); await P.sleep(1500); };
const S = `(() => { const p = document.querySelector('#panel'), A = atlas; return (p.hidden ? 'no card' : p.querySelector('h2')?.textContent + (p.querySelector('[data-quests] h3') ? ' +' + p.querySelector('[data-quests] h3').textContent : '')) + ' | ' + A.mode + ' ' + (A.zoneIn || '') + ' | ' + location.hash; })()`;
const type = (t) => P.ev(`(async () => { const i = document.querySelector('#q'); i.focus(); i.value = ${JSON.stringify(t)}; i.dispatchEvent(new Event('input')); await new Promise((r) => setTimeout(r, 1200)); const b = document.querySelector('#hits button'); if (!b) return 'no hit'; const t = b.innerText.replace(/\\s+/g, ' '); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return t; })()`);
for (const withQuest of [true]) {
  for (const t of ['Fippy Darkpaw', 'Cloak of Flames', 'Lord Nagafen', 'Qeynos Hills', 'Nillipuss']) {
    await P.go(withQuest ? '#quest/bard-epic/3' : ''); if (withQuest) await settle();
    const hit = await type(t); await settle(); console.log(withQuest ? '[quest open]' : '', t, '->', hit, '::', await P.ev(S));
  }
}
await P.shot(`basic-${w}`);
P.done();
