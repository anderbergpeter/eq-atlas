// put the pairs side by side, two pairs in a row
import fs from 'node:fs'; import { page } from './lib.mjs';
const [from, to, out, phone] = [+process.argv[2], +process.argv[3], process.argv[4], process.argv[5] === 'phone'];
const pick = JSON.parse(fs.readFileSync('qa/quest/pics/pick.json')).slice(from, to);
const P = await page(); await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(700);
const W = phone ? 200 : 300, H = phone ? 433 : 300, C = phone ? 3 : 2;
await P.ev(`(() => { const c = document.createElement('canvas'); c.width = ${C * 2 * W}; c.height = ${Math.ceil(pick.length / C) * H}; c.getContext('2d').fillRect(0, 0, c.width, c.height); window.c = c; })()`);
for (let i = 0; i < pick.length; i++) { const p = pick[i];
  for (const [j, tag] of ['orig', 'ours'].entries()) { const f = `qa/quest/pics/p-${phone ? 'ph-' : ''}${p.id}-${tag}.jpg`; if (!fs.existsSync(f)) continue; const r = await P.ev(`(async () => { const im = new Image(); im.src = 'data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}'; await im.decode(); window.c.getContext('2d').drawImage(im, ${(i % C) * 2 * W + j * W}, ${Math.floor(i / C) * H}, ${W}, ${H}); return 1; })()`); if (r !== 1) console.log(p.id, r); }
  await P.ev(`(() => { const g = window.c.getContext('2d'), x = ${(i % C) * 2 * W}, y = ${Math.floor(i / C) * H}; g.strokeStyle = '#ff0'; g.strokeRect(x, y, ${2 * W}, ${H}); g.fillStyle = '#000'; g.fillRect(x, y, ${2 * W}, 20); g.fillStyle = '#ff0'; g.font = '14px sans-serif'; g.fillText(${JSON.stringify(`${p.id} | ${p.zone} | ${p.race} ${p.cls} ${p.body}${p.dress}`)}.slice(0, ${phone ? 60 : 90}), x + 4, y + 15); })()`);
}
const url = await P.ev(`window.c.toDataURL('image/jpeg', .9)`);
fs.writeFileSync(`qa/quest/pics/${out}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
P.done();
