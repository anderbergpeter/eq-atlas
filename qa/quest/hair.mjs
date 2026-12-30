import fs from 'node:fs';
import { page } from './lib.mjs';
const P = await page(); if ((await P.ev('!!window.Q')) !== true) { await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8')); }
const L = JSON.parse(process.argv[2]);
for (const [name, js] of L) { const r = await P.ev(`(async () => { const Q = window.Q, a = window.atlas; ${js} })()`); if (typeof r !== 'number') console.log(name, JSON.stringify(r)); await P.shot(name); }
P.done();
