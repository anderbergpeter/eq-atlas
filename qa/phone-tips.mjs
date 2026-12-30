// pictures of the worst item windows, and the line that sticks out
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=0', 'mid');
for (const [size, names] of [['mid', ['Boots of Bladecalling', 'Lycanthropic Staff', "Donal's Leggings of Mourning"]], ['se', ['Boots of Bladecalling', 'Bone Bracelet of Condemnation', 'Blood Ember Greaves']]]) {
  await p.size(size); let i = 0;
  for (const name of names) {
    const r = await p.ev(`(async()=>{ const { Facts } = await import('/atlas/named/facts.js?qa'); const F = window.__F ??= new Facts('/atlas/named/', ''); await F.load(); F.hide(); let a = window.__a; if (!a) { a = window.__a = document.createElement('a'); a.href = 'https://example.invalid/'; a.style.cssText = 'position:fixed;left:20px;top:50%'; document.body.append(a); }
      a.dataset.nfItem = ${JSON.stringify(name)}; F.show(a, true); const w = F.tip.querySelector('.nf-win').getBoundingClientRect(); return [...F.tip.querySelectorAll('.nf-win span')].filter((s) => s.getBoundingClientRect().right > w.right - 2).map((s) => s.textContent.slice(0, 140)); })()`);
    console.log(size, name, JSON.stringify(r)); await p.sleep(900); await p.shot(`tip-${size}-${i++}`);
  }
}
await p.close(); process.exit(0);
