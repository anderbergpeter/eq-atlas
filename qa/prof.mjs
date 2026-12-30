// where the time goes while walking with a slow processor: node prof.mjs <url> <rate>
import { ev, send, sleep, start, stop, out } from './perf.mjs';
await start(); await sleep(3000); await ev("atlas.go('commons')"); await sleep(10000); await ev("atlas.ui.hide(); document.querySelector('#b-walk').click()"); await sleep(5000);
await send('Emulation.setCPUThrottlingRate', { rate: +process.argv[3] || 4 }); await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 }); await send('Profiler.start');
await ev('atlas.walk.stick=[0,-1]; window.__i=setInterval(()=>dispatchEvent(new Event("pointermove")),200)'); await sleep(10000); await ev('atlas.walk.stick=[0,0]; clearInterval(__i)');
const p = (await send('Profiler.stop')).result.profile;
const by = new Map(p.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of p.nodes) for (const c of n.children || []) up.set(c, n.id);
const self = {}, incl = {}; let total = 0;
const key = (n) => { const f = n.callFrame; return (f.functionName || '(anon)') + ' ' + f.url.split('/').pop().split('?')[0] + ':' + (f.lineNumber + 1) + ':' + f.columnNumber; };
p.samples.forEach((s, i) => { const dt = p.timeDeltas[i] || 0, n = by.get(s); if (n.callFrame.functionName === '(idle)') return; total += dt; self[key(n)] = (self[key(n)] || 0) + dt; const seen = new Set(); for (let id = s; id; id = up.get(id)) { const m = by.get(id); if (!m.callFrame.url) continue; const k = key(m); if (!seen.has(k)) { seen.add(k); incl[k] = (incl[k] || 0) + dt; } } });
const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${Math.round(v / total * 100)}% ${k}`);
out({ busySeconds: Math.round(total / 1e5) / 10 }); console.log('self\n ' + top(self).join('\n ')); console.log('with callees\n ' + top(incl).join('\n '));
await stop(); process.exit(0);
