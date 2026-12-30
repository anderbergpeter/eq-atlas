// one visit from a cold cache: load, look round, a city, on foot, a dungeon, a named monster, then a second visit
import { ev, measure, net, out, start, stop, sleep, send } from './perf.mjs';
out({ readySeconds: await start(), gpu: await ev(`(()=>{const g=atlas.r.getContext(); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})()`) });
await sleep(4000); out({ net: 'first load', ...net() }); out(await measure('world view, standing still', 6));
await ev(`atlas.go('qeynos')`); await sleep(9000); out({ net: 'fly to Qeynos', ...net() }); out(await measure('city', 6));
await ev(`atlas.go('commons')`); await sleep(5000); await ev(`atlas.ui.hide(); document.querySelector('#b-walk').click()`); await sleep(5000); out({ net: 'Commonlands on foot', ...net() }); out(await measure('on foot, standing', 6));
await ev(`atlas.walk.stick=[0,-1]`); const p = measure('on foot, walking', 8); await sleep(8000); out(await p); await ev(`atlas.walk.stick=[0,0]; document.querySelector('#b-walk').click()`); await sleep(1000); net();
await ev(`atlas.go('soldunga')`); await sleep(9000); out({ net: 'dungeon Sol A', ...net() }); out(await measure('dungeon', 6));
await ev(`atlas.mobs.go(atlas.mobs.find('lord-nagafen'))`); await sleep(9000); out({ net: 'to Lord Nagafen', ...net() }); out(await measure('at a dragon', 6));
for (const z of ['gfaydark', 'freportw', 'kael', 'lakeofillomen', 'commons', 'velketor', 'sebilis']) { await ev(`atlas.go('${z}')`); await sleep(6000); }
out({ net: 'seven more zones', ...net() }); out(await measure('after a long visit', 5));
await ev(`atlas.home()`); await sleep(5000); net(); await send('Page.navigate', { url: 'about:blank' }); await sleep(2000); net();
out({ secondVisitReadySeconds: await start() }); await sleep(4000); out({ net: 'second visit, cache warm', ...net() });
await stop(); process.exit(0);
