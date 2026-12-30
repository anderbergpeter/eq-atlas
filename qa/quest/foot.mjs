// on foot with a quest card open
import { page } from './lib.mjs';
const P = await page(); const [w, h] = [+(process.argv[2] || 1280), +(process.argv[3] || 720)]; await P.size(w, h); await P.go('#quest/bard-epic/3');
const settle = async () => { await P.sleep(1200); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(150); await P.sleep(1200); };
const S = `(() => { const p = document.querySelector('#panel'), A = atlas, W = A.walk, o = { card: p.hidden ? '-' : p.querySelector('h2')?.textContent, on: p.querySelector('li.on')?.dataset.step ?? 0, mode: A.mode, at: A.zoneIn, hash: location.hash }; if (W.p && A.mode !== 'world' || W.walking) { o.p = [W.p.x, W.p.y, W.p.z].map(Math.round); const f = W.floor(W.p.x, W.p.z, W.p.y + 4); o.floor = f < -1e8 ? 'none' : Math.round(f); o.ceil = Math.round(W.over(W.p.x, W.p.z, W.p.y + 2)[0] - W.p.y); } o.cam = [A.cam.position.x, A.cam.position.y, A.cam.position.z].map(Math.round); return JSON.stringify(o); })()`;
await settle(); console.log('step 3', await P.ev(S));
await P.press('KeyV', 'v', 86); await settle(); console.log('V', await P.ev(S)); await P.shot(`foot-v-${w}`);
const next = (d = 1) => P.ev(`document.querySelector('#panel [data-d="${d}"]')?.click() ?? 'no button'`);
for (const label of ['next 4 (place, surface)', 'next 5', 'next 6', 'next 7']) { await next(); await settle(); console.log(label, await P.ev(S)); }
await P.shot(`foot-7-${w}`);
await next(); await settle(); console.log('next 8 (dungeon)', await P.ev(S)); await P.shot(`foot-8-${w}`);
await next(-1); await settle(); console.log('back 7', await P.ev(S));
await P.ev(`atlas.ui.quests.open('bard-epic', 11)`); await settle(); console.log('open 11 Maligar', await P.ev(S)); await P.shot(`foot-11-${w}`);
await P.press('KeyV', 'v', 86); await settle(); console.log('V again', await P.ev(S)); await P.shot(`foot-v2-${w}`);
await P.press('KeyE', 'e', 69); await settle(); console.log('E', await P.ev(S)); await P.shot(`foot-e-${w}`);
await P.press('KeyE', 'e', 69); await settle(); console.log('E again', await P.ev(S));
await P.press('KeyW', 'w', 87, 1500); await settle(); console.log('walked', await P.ev(S));
P.done();
