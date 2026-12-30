import { page } from './quest/lib.mjs';
const mobile = process.argv[2] === 'phone';
const P = await page(); await P.size(...(mobile ? [375, 812] : [1280, 720])); await P.go(); await P.sleep(2500);
const { ev, sleep, send } = P;
const mid = `(() => { const p = document.querySelector('#panel'), l = p.querySelector('.quest li.on'), w = p.querySelector('.walk'); if (!l) return 'no lit step'; const a = l.getBoundingClientRect(), b = p.getBoundingClientRect(), seen = b.height - (w?.offsetHeight || 0); return JSON.stringify({ n: +l.dataset.step, off: Math.round((a.top + a.height / 2) - (b.top + seen / 2)), tall: a.height > seen, cut: Math.round(Math.max(0, b.top - a.top, a.bottom - (b.top + seen))) }); })()`;
for (const quest of ['treant-fists', 'hogcallers-inn', 'bard-epic']) {
  await ev(`atlas.ui.quests.open('${quest}', 1)`); await sleep(5000);
  const n = await ev(`document.querySelectorAll('#panel .quest li[data-step]').length`);
  const walk = async (re, times) => { const out = []; for (let i = 0; i < times; i++) { const r = await ev(`(() => { const b = [...document.querySelectorAll('#panel .walk button')].find((x) => ${re}.test(x.textContent)); if (!b || b.disabled) return false; b.click(); return true; })()`); if (!r) break; await sleep(2600); for (let t = 0; t < 40 && await ev('!!(atlas.busy || atlas.rig.anim)'); t++) await sleep(300); await sleep(900); out.push(await ev(mid)); } return out; };
  const many = quest === 'bard-epic' ? 6 : 20;
  const fw = await walk('/Next/', many);
  if (quest === 'bard-epic') { await ev(`atlas.ui.quests.open('bard-epic', ${n - 3})`); await sleep(6000); fw.push(...await walk('/Next/', 5)); }
  const bk = await walk('/Back|Prev/', 3);
  const bad = [...fw, ...bk].map((s) => (s[0] === '{' ? JSON.parse(s) : s)).filter((s) => typeof s === 'string' || Math.abs(s.off) > 60 || s.cut > 4);
  console.log(quest, 'steps', n, 'checked', fw.length + bk.length, 'off-middle or cut:', JSON.stringify(bad));
  await P.shot((mobile ? 'ph-' : 'pc-') + quest);
}
P.done();
