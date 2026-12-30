import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1000, 640); await P.go(); if (process.argv[2] !== 'plain') await P.ev(fs.readFileSync('qa/inject.js', 'utf8')); P.done();
