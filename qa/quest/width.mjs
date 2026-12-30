import { page } from './lib.mjs';
const P = await page(); await P.go();
for (const [w, h] of [[821, 600], [900, 700], [1024, 768], [820, 1180], [812, 375]]) {
  await P.size(w, h); await P.sleep(1500);
  console.log(w, h, await P.ev(`(() => { const b = [...document.querySelectorAll('#conts button')].find((x) => x.textContent === 'Quests'), r = b.getBoundingClientRect(), s = document.querySelector('#search').getBoundingClientRect(); return JSON.stringify({ quests: [r.x, r.y, r.width, r.height].map(Math.round), onTop: r.width > 0 && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)), search: [Math.round(s.x), Math.round(s.y)], over: r.right > s.left && r.bottom > s.top && r.top < s.bottom }); })()`));
  await P.shot(`width-${w}`);
}
P.done();
