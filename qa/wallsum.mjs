import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const g = { held: [], open: [], other: [] };
  for (const w of fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse)) {
    const r = w.r; if (!r?.front) { g.other.push(w.zone + '(err)'); continue; }
    const thru = (t) => t.min <= -6; const held = ['front', 'back'].filter((s) => !thru(r[s]) && thru(r[s + 'Free'])); const open = ['front', 'back'].filter((s) => thru(r[s]));
    const tag = `${w.zone}(${w.tex.replace('.bmp', '')})`; if (held.length) g.held.push(tag + ' ' + held.length); else if (open.length) g.open.push(tag + ' ' + open.length); else g.other.push(tag);
  }
  console.log(f); for (const k in g) console.log(' ', k, g[k].length, ':', g[k].join(', '));
}
