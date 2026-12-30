// the same visit as perf-visit.mjs, as a phone: coarse pointer, small dense screen. Memory and data only; times mean nothing on a desktop chip.
import { ev, measure, net, out, start, stop, sleep, send } from './perf.mjs';
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await start(); await sleep(5000);
out(await ev(`({coarsePointer: matchMedia('(pointer: coarse)').matches, quality: atlas.quality, ultra: atlas.ultra, pixelRatio: atlas.r.getPixelRatio(), canvas: [atlas.r.domElement.width, atlas.r.domElement.height]})`));
out({ net: 'first load', ...net() }); out(await measure('world view', 4));
await ev(`atlas.go('qeynos')`); await sleep(9000); out({ net: 'fly to Qeynos', ...net() }); out(await measure('city', 4));
await ev(`atlas.go('commons')`); await sleep(5000); await ev(`atlas.ui.hide(); document.querySelector('#b-walk').click()`); await sleep(6000); out(await measure('on foot', 4)); await ev(`document.querySelector('#b-walk').click()`); await sleep(1000);
await ev(`atlas.go('soldunga')`); await sleep(9000); out(await measure('dungeon', 4));
await ev(`atlas.mobs.go(atlas.mobs.find('lord-nagafen'))`); await sleep(9000); out(await measure('at a dragon', 4));
for (const z of ['gfaydark', 'freportw', 'kael', 'lakeofillomen', 'commons', 'velketor', 'sebilis']) { await ev(`atlas.go('${z}')`); await sleep(6000); }
net(); out(await measure('after a long visit', 4));
await stop(); process.exit(0);
