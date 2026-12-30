// the version list on the live site: every entry has date and time, in the reader's own time zone, nothing outside the box
import { phone } from './phone.mjs';
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=0';
const p = await phone(url, 'mid'); const { ev, sleep, send, shot } = p;
for (const [tz, dev] of [['Europe/Stockholm', 'phone'], ['America/New_York', 'phone'], ['Asia/Tokyo', 'desk'], ['Europe/Stockholm', 'desk']]) {
  await send('Emulation.setTimezoneOverride', { timezoneId: tz });
  if (dev === 'phone') await p.size('mid'); else { await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); }
  await p.go(url + '&z=' + tz.replace('/', '') + dev, "!!window.atlas?.ready && !!document.querySelector('#intro')?.classList.contains('gone')");
  await ev(`document.querySelector('#about summary').click()`); await sleep(1500);
  const r = await ev(`(()=>{const a=document.querySelector('#about'); const box=[...a.children].find(c=>c.tagName!=='SUMMARY'); const t=box.innerText; const vers=t.match(/^(New in )?\\d+\\.\\d+\\.\\d+.*$/gm)||[]; const without=vers.filter(v=>!/\\d{1,2} \\w+ \\d{4}, \\d\\d:\\d\\d/.test(v)); const b=box.getBoundingClientRect(); const out=[...box.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(); return r.width && (r.left<b.left-1||r.right>b.right+1)}).length; return {v: document.querySelector('#about summary').textContent.trim(), entries: vers.length, without, first: vers[0], second: vers[1], last: vers[vers.length-1], outsideSideways: out, sideScroll: box.scrollWidth-box.clientWidth, box:[Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)], screen:[innerWidth,innerHeight]} })()`);
  await shot(`about-${dev}-${tz.split('/')[1]}`); console.log(tz, dev, JSON.stringify(r));
}
await p.close(); process.exit(0);
