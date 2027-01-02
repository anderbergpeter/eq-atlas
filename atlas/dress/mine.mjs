// The file the game writes after /outputfile inventory: what one wears, and what lies in the bags and in the bank. One line for each place, with tabs between: the place, the name of the thing, its number, how many.
/** the same thing however its name is written: the game and the wiki do not use the same marks */
export const same = (n) => n.toLowerCase().replace(/[`'´’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const bare = (s) => s.toLowerCase().replace(/[^a-z]/g, '').replace(/^ranged$/, 'range').replace(/s$/, ''), IN = { bag: 'in your bags', bank: 'in your bank', worn: 'you wear it' };
/** { worn: a name for each slot, all: Map of name to how many and where }, or null if it is some other file. SLOTS are those of Gear */
export function read(text, SLOTS) { const worn = SLOTS.map(() => ''), all = new Map(); let lines = 0, known = 0;
  for (const l of text.split(/\r?\n/)) { const [at, name, id, many] = l.split('\t').map((x) => x.trim()); if (!at || name === undefined || /^location$/i.test(at)) continue; lines++; const where = /^general/i.test(at) ? 'bag' : /^(shared ?)?bank/i.test(at) ? 'bank' : /^(held|cursor)/i.test(at) ? 'bag' : 'worn', b = bare(at);
    if (where !== 'worn' || b === 'charm' || SLOTS.some(([s]) => bare(s) === b)) known++; else continue; if (!name || /^empty$/i.test(name) || id === '0') continue;
    if (where === 'worn') { const i = SLOTS.findIndex(([s], k) => bare(s) === b && !worn[k]); if (i >= 0) worn[i] = name; }
    const o = all.get(name) || { n: 0, at: where }; o.n += where === 'worn' ? 1 : Math.max(1, +many || 1); if (where === 'worn' || where === 'bag' && o.at === 'bank') o.at = where; all.set(name, o); }
  return lines && known >= 5 && known > lines / 2 ? { worn, all } : null; }
/** who can wear the most of it: the one chosen already if nobody does better. `who` are [class, race, bit of the class, bit of the race] */
export function wearer(things, who, now) { const fit = ([, , c, r]) => things.filter((e) => e.classes & c && e.races & r).length; let b = who.find((w) => w[0] === now[0] && w[1] === now[1]), m = b ? fit(b) + .5 : -1; for (const w of who) { const q = fit(w) + (w[0] === now[0] ? .25 : 0) + (w[1] === now[1] ? .1 : 0); if (q > m) { m = q; b = w; } } return b; }
export const place = (o) => IN[o.at] || '';
/** which file it was, kept in the browser beside that of Live (js/follow.js) so that one need not look for it again: only where it lies, nothing of what is in it */
export const slot = (f) => new Promise((ok, no) => { const q = indexedDB.open('eq-live', 1); q.onupgradeneeded = () => q.result.createObjectStore('file'); q.onerror = () => no(q.error); q.onsuccess = () => { const d = q.result, t = d.transaction('file', 'readwrite'), r = f(t.objectStore('file')); t.oncomplete = () => { d.close(); ok(r.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }; });
