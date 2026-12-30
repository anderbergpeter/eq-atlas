import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.sleep(2000);
console.log(await P.ev(`(async () => { atlas.ui.quests.open('deathfist-belts', 2); await new Promise((r) => setTimeout(r, 6000)); return [...document.querySelectorAll('p i')].map((e) => e.textContent); })()`)); await P.shot('dfist'); P.done();
