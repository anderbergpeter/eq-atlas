import fs from 'node:fs'; import { page } from './quest/lib.mjs';
const P = await page(); await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(500);
const ids = fs.readdirSync('qa/quest/pics').filter((f) => /^og-.*\.jpg$/.test(f)).sort();
for (let k = 0; k * 25 < ids.length; k++) { const set = ids.slice(k * 25, k * 25 + 25).map((f) => [f.slice(3, -4), 'data:image/jpeg;base64,' + fs.readFileSync('qa/quest/pics/' + f).toString('base64')]);
  const url = await P.ev(`(async (set) => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1000; const g = c.getContext('2d'); for (let i = 0; i < set.length; i++) { const im = new Image(); im.src = set[i][1]; await im.decode(); const x = (i % 5) * 320, y = Math.floor(i / 5) * 200; g.drawImage(im, x, y, 320, 200); g.fillStyle = '#ff0'; g.font = '13px sans-serif'; g.fillText(set[i][0], x + 4, y + 14); } return c.toDataURL('image/jpeg', .85); })(${JSON.stringify(set)})`);
  fs.writeFileSync('qa/quest/pics/osheet' + k + '.jpg', Buffer.from(url.split(',')[1], 'base64')); }
console.log(ids.length); P.done();
