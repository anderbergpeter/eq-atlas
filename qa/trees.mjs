// the same low view on a phone in the current build and 0.1.28: trees and textures
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=2', 'mid'); const { ev, sleep, shot } = p;
for (const [tag, url] of [['now', 'http://localhost:8141/atlas/'], ['old', 'http://localhost:8141/qa/old/atlas/']]) {
  await p.go(url + '?q=2&x=' + tag, "!!window.atlas?.ready && !!document.querySelector('#intro')?.classList.contains('gone')");
  await ev(`atlas.go('commons')`); await sleep(5000); await ev(`atlas.ui.hide(); document.querySelector('#b-walk').click()`); await sleep(6000);
  await ev(`document.querySelector('#note').hidden = true`); await shot(`trees-${tag}`);
  console.log(tag, await ev(`JSON.stringify({v: document.querySelector('#about summary').textContent, at: [atlas.walk.pos.x, atlas.walk.pos.z].map(Math.round), yaw: +atlas.rig.yaw.toFixed(2), q: atlas.quality})`));
}
if (p.errors.length) console.log('page errors: ' + p.errors.slice(0, 5).join(' | ').slice(0, 500));
await p.close(); process.exit(0);
