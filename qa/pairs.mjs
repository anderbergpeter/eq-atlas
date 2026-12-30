// picture pics/phone/pairs.html: node pairs.mjs <out> <width> <height>
import fs from 'node:fs';
import { phone } from './phone.mjs';
const [out, w, h] = process.argv.slice(2);
const p = await phone('http://localhost:8141/atlas/?q=0', 'mid');
await p.send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: false });
await p.send('Page.navigate', { url: 'http://localhost:8141/qa/pics/phone/pairs.html?' + Date.now() }); await p.sleep(2500);
const s = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(out, Buffer.from(s.result.data, 'base64'));
await p.close(); process.exit(0);
