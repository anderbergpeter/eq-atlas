import fs from 'node:fs'; import { page } from '../quest/lib.mjs';
const P = await page(); await P.send('Page.navigate', { url: 'http://127.0.0.1:8141/qa/models/orig.html' }); for (let i = 0; i < 50 && (await P.ev('!!window.ok')) !== true; i++) await P.sleep(200);
const codes = fs.readdirSync('qa/models/orig').map((f) => f.slice(0, -5)).sort(); fs.mkdirSync('qa/models/pics', { recursive: true });
for (let k = 0; k * 110 < codes.length; k++) { const d = await P.ev(`sheet(${JSON.stringify(codes.slice(k * 110, k * 110 + 110))}, 11, 170, 170)`); if (!d?.startsWith('data:')) { console.log('got', d, P.logs.slice(0, 4)); break; } fs.writeFileSync(`qa/models/pics/all-${k}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
P.done();
