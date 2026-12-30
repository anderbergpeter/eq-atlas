// where the camera arrives at Cekenar on a phone, and what one drag does: two pictures
import { ev, send, go, drag, state } from './taps.mjs';
import fs from 'node:fs';
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 78 }); fs.writeFileSync(`qa/pics/phone/${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
await go('cekenar'); await new Promise((r) => setTimeout(r, 2500)); await shot('cek-arrive'); console.log(JSON.stringify(await state()));
await drag(155, 260, 60, 0); await new Promise((r) => setTimeout(r, 2000)); await shot('cek-drag'); console.log(JSON.stringify(await state()));
process.exit(0);
