import { page } from './quest/lib.mjs';
const P = await page(); await P.size(375, 812); await P.go();
const settle = async () => { await P.sleep(2000); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(200); await P.sleep(3000); };
console.log('phone quests button / more', await P.ev(`(async () => { [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'More').click(); await new Promise((r) => setTimeout(r, 600)); return [...document.querySelectorAll('button')].filter((x) => /quest/i.test(x.textContent) && x.getBoundingClientRect().width > 0).length + ' | placeholder ' + document.querySelector('#q').placeholder; })()`));
for (const t of ['qeynos', 'bard', 'nagafen', 'cloak of flames', 'halas', 'merchant']) console.log(t.padEnd(16), await P.ev(`(async () => { const i = document.querySelector('#q'); i.focus(); i.value = ${JSON.stringify(t)}; i.dispatchEvent(new Event('input')); await new Promise((r) => setTimeout(r, 900)); return [...document.querySelectorAll('#hits button span')].slice(0, 6).map((s) => s.textContent).join(' | '); })()`));
for (const [id, tag] of [['barthal', 'barthal'], ['vessel-drozlin', 'drozlin'], ['kellek-felhammer', 'kellek']]) {
  await P.go(); await P.ev(`atlas.mobs.go(atlas.mobs.list.find((e) => e.id === '${id}'))`); await settle(); await P.ev(`atlas.ui.bW.click()`); await settle(); await P.shot('ph104-' + tag);
}
await P.go('#quest/bard-epic/2'); await settle(); await P.shot('ph104-near'); console.log('near', await P.ev(`document.querySelector('#panel .near')?.textContent`));
await P.size(1280, 720); await P.go('#fearplane'); await settle(); console.log('fear card', await P.ev(`document.querySelector('#panel').innerText.replace(/\\s+/g, ' ').slice(60, 220)`));
P.done();
