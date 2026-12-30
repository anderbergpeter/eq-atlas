import { T } from './erud-geo.mjs'; import fs from 'node:fs';
const F = T.filter((f) => f.V.some((p) => p[0] > -500 && p[0] < 650 && p[2] > 600 && p[2] < 1800));
fs.writeFileSync(new URL('./erud-tris.json', import.meta.url), JSON.stringify(F.map((f) => [f.tex.replace('.bmp', ''), ...f.V.flat().map((v) => Math.round(v * 10) / 10)]))); console.log(F.length);
