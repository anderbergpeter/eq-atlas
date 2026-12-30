import fs from 'node:fs';
const D = process.argv[2] || '900'; const a = JSON.parse(fs.readFileSync(`qa/fill-fly-${D}.json`)), b = JSON.parse(fs.readFileSync(`qa/fill-calm-${D}.json`));
for (let i = 0; i < a.length; i++) { const f = a[i], c = b[i]; if (typeof f === 'string' || typeof c === 'string') { console.log(f, c); continue; }
  const A = new Set(f.after.tiles), B = new Set(c.after.tiles); const only = [...B].filter((k) => !A.has(k)), extra = [...A].filter((k) => !B.has(k));
  console.log(f.z, `fast ${f.fastFrames} at ${f.ftPerS} ft/s | at stop: walls [${f.atStop.structs}] ground ${f.atStop.tiles} waiting ${f.atStop.pending} | after: ground ${A.size} vs calm ${B.size} (missing ${only.length}, extra ${extra.length}) walls [${f.after.structs}] vs [${c.after.structs}] plants ${f.after.plants}/${c.after.plants} figures ${f.after.figures}/${c.after.figures}`); }
