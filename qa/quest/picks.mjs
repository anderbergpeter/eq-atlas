import { page } from './lib.mjs';
const P = await page(); const [w, h] = [+(process.argv[2] || 1280), +(process.argv[3] || 720)]; await P.size(w, h);
for (const t of ['Konia', 'Torch of Misty', 'Singing Short Sword', 'quests', 'Diamond']) {
  await P.go();
  const hit = await P.ev(`(async () => { const i = document.querySelector('#q'); i.focus(); i.value = ${JSON.stringify(t)}; i.dispatchEvent(new Event('input')); await new Promise((r) => setTimeout(r, 1200)); const all = [...document.querySelectorAll('#hits button')]; const b = all.find((x) => /Epic|quests/i.test(x.innerText)) || all[0]; if (!b) return 'no hit'; const t = b.innerText.replace(/\\s+/g, ' '); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return t; })()`);
  await P.sleep(5000);
  console.log(t, '->', hit, '::', await P.ev(`(() => { const p = document.querySelector('#panel'), A = atlas; return (p.hidden ? 'no card' : p.querySelector('h2')?.textContent) + ' | step ' + (p.querySelector('li.on')?.dataset.step || 0) + ' | ' + A.mode + ' ' + (A.zoneIn || '') + ' D=' + Math.round(A.rig.D) + ' | ' + location.hash; })()`));
}
P.done();
