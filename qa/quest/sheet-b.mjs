import fs from 'node:fs'; import { page } from './lib.mjs';
const ids = ['shadowpincer', 'grink', 'queen-klaknak', 'a-minnow', 'a-piranha-qrg', 'a-bat', 'a-royal-fish', 'rogue-clockwork', 'a-giant-rat', 'a-giant-scarab', 'terrorantula', 'a-large-piranha'];
const P = await page(); await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(300);
for (const [tag, w, h, per] of [['pc', 400, 225, 3], ['ph', 200, 433, 6]]) {
  await P.ev(`{ window.I = []; }`);
  for (const id of ids) await P.ev(`window.I.push([${JSON.stringify(id)}, 'data:image/jpeg;base64,${fs.readFileSync(`qa/quest/pics/b-${tag}-${id}.jpg`).toString('base64')}'])`);
  const d = await P.ev(`(async () => { const C = document.createElement('canvas'); C.width = ${w * per}; C.height = Math.ceil(window.I.length / ${per}) * ${h}; const g = C.getContext('2d'); for (let i = 0; i < window.I.length; i++) { const [id, u] = window.I[i], im = new Image(); im.src = u; await im.decode(); const x = (i % ${per}) * ${w}, y = Math.floor(i / ${per}) * ${h}; g.drawImage(im, x, y, ${w}, ${h}); g.fillStyle = '#000'; g.fillRect(x, y, ${w}, 16); g.fillStyle = '#ff0'; g.font = '12px sans-serif'; g.fillText(id, x + 3, y + 12); g.strokeStyle = '#ff0'; g.strokeRect(x, y, ${w}, ${h}); } return C.toDataURL('image/jpeg', .9); })()`);
  fs.writeFileSync(`qa/quest/pics/beasts-${tag}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
P.done();
