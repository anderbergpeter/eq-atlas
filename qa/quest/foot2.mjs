// on foot: E at a figure, its quest list, open the quest, Next
import { page } from './lib.mjs';
const P = await page(); const [w, h] = [+(process.argv[2] || 1280), +(process.argv[3] || 720)]; await P.size(w, h); await P.go();
const settle = async () => { await P.sleep(1200); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(150); await P.sleep(1200); };
const S = `(() => { const p = document.querySelector('#panel'), A = atlas, W = A.walk, o = { card: p.hidden ? '-' : p.querySelector('h2')?.textContent, on: p.querySelector('li.on')?.dataset.step ?? 0, walking: !!W.on, mode: A.mode, at: A.zoneIn, hash: location.hash }; if (W.on) { o.p = [W.p.x, W.p.y, W.p.z].map(Math.round); const f = W.floor(W.p.x, W.p.z, W.p.y + 4); o.floor = f < -1e8 ? 'none' : Math.round(f - W.p.y); } return JSON.stringify(o); })()`;
await P.ev(`atlas.mobs.go(atlas.mobs.list.find((e) => e.name === 'Maligar'))`); await settle();
await P.ev(`atlas.ui.bW.click()`); await settle(); console.log('walk', await P.ev(S));
await P.press('KeyE', 'e', 69); await settle(); console.log('E', await P.ev(S), await P.ev(`document.querySelector('#panel [data-quests]')?.innerText.replace(/\\s+/g,' ') ?? 'no quest box'`)); await P.shot(`foot-card-${w}`);
console.log(await P.ev(`(async () => { const b = document.querySelector('#panel [data-quests] [data-q]'); if (!b) return 'none'; b.click(); await new Promise((r) => setTimeout(r, 1500)); return 'opened'; })()`), await P.ev(S)); await P.shot(`foot-quest-${w}`);
await P.ev(`document.querySelector('#panel [data-d="1"]').click()`); await settle(); console.log('next', await P.ev(S)); await P.shot(`foot-next-${w}`);
await P.ev(`atlas.ui.quests.open('bard-epic', 1)`); await settle(); console.log('step 1', await P.ev(S));
await P.ev(`atlas.ui.bW.click()`); await settle(); console.log('walk again', await P.ev(S)); await P.shot(`foot-again-${w}`);
await P.ev(`location.hash = 'quest/bard-epic/8'`); await settle(); console.log('bookmark 8 while walking', await P.ev(S)); await P.shot(`foot-bm-${w}`);
P.done();
