import fs from 'node:fs';
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(640, 400); await P.go(); 
const fsn = fs.readdirSync('qa/quest/pics').filter((f) => /^kel-.*\.jpg$/.test(f)).sort();
for (let k = 0; k * 20 < fsn.length; k++) {
  const set = fsn.slice(k * 20, k * 20 + 20).map((f) => [f, 'data:image/jpeg;base64,' + fs.readFileSync('qa/quest/pics/' + f).toString('base64')]);
  const url = await P.ev(`(async (set) => { const c = document.createElement('canvas'); c.width = 1280; c.height = 1000; const g = c.getContext('2d'); for (let i = 0; i < set.length; i++) { const im = new Image(); im.src = set[i][1]; await im.decode(); const x = (i % 4) * 320, y = Math.floor(i / 4) * 200; g.drawImage(im, x, y, 320, 200); g.fillStyle = '#ff0'; g.font = '11px sans-serif'; g.fillText(set[i][0], x + 4, y + 192); } return c.toDataURL('image/jpeg', .85); })(${JSON.stringify(set)})`);
  fs.writeFileSync('qa/quest/pics/kelsheet' + k + '.jpg', Buffer.from(url.split(',')[1], 'base64'));
}
console.log(fsn.length); P.done();
