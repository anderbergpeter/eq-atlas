import fs from 'node:fs';
const load = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const now = load('qa/entr138.jsonl'), old = Object.fromEntries(load('qa/entr-0165.jsonl').map((r) => [r.a + '>' + r.b + '#' + r.nth, r]));
const state = (r) => { const w = r?.walk; if (!r) return 'new'; if (r.err || !w || w.err) return 'error ' + (r.err || w?.err || '').slice(0, 60); if ('zoned' in w) return w.zoned ? 'ok' : 'MISS ' + JSON.stringify(w.miss); return (w.r === 'there' || w.r === 'ok' || w.r === 'reached' || w.r === true || (w.left != null && w.left <= 20 && Math.abs(w.dy || 0) <= 35)) ? 'ok' : 'SHORT left ' + Math.round(w.left) + ' dy ' + Math.round(w.dy || 0) + ' ' + w.r + (w.at ? ' at ' + w.at.zone + ' ' + w.at.local : ''); };
const bad = []; let ok = 0; for (const r of now) { const s = state(r), o = state(old[r.a + '>' + r.b + '#' + r.nth]); if (s === 'ok') ok++; else bad.push(r.i + ' ' + r.a + '>' + r.b + '#' + r.nth + ' now ' + s + ' | 0.1.65: ' + o.slice(0, 40)); }
console.log('ways', now.length, 'arrived', ok, 'not', bad.length); console.log(bad.join('\n'));
