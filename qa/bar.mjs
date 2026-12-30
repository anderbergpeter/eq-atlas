// QA-028 and QA-030 on a phone: does the button row fit, More, the jump button, tilting with two fingers, help for touch
import { ev, send, sleep, start, stop, out } from './perf.mjs';
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
const tapOn = async (sel) => { const r = await ev(`(()=>{const e=document.querySelector('${sel}'); if(!e) return null; const r=e.getBoundingClientRect(); return r.width?[r.x+r.width/2,r.y+r.height/2]:null})()`); if (!r) return false; await touch('touchStart', [r]); await sleep(80); await touch('touchEnd', []); await sleep(900); return true; };
const bar = () => ev(`(()=>{const f=document.querySelector('footer'); const all=[...f.querySelectorAll('button,a,input,label')].filter(e=>e.getBoundingClientRect().width); const off=all.filter(e=>{const r=e.getBoundingClientRect(); return r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||r.top<-1}).map(e=>e.id||e.textContent.trim().slice(0,12)); return { shown: all.length, outsideScreen: off }})()`);
await size(390, 844); await start(); await sleep(4000);
for (const [w, h] of [[390, 844], [320, 568], [844, 390]]) {
  await size(w, h); await sleep(1500);
  const o = { screen: w + 'x' + h, closed: await bar(), more: await tapOn('#b-more') }; o.open = await bar(); await tapOn('#b-more'); out(o);
}
await size(390, 844); await sleep(1000);
const tilt0 = await ev('atlas.rig.tilt ?? atlas.rig.gTilt'), cam0 = await ev('atlas.cam.position.y');
await touch('touchStart', [[150, 400], [240, 400]]); for (let i = 1; i <= 12; i++) { await sleep(30); await touch('touchMove', [[150, 400 - i * 12], [240, 400 - i * 12]]); } await touch('touchEnd', []); await sleep(1500);
out({ twoFingersUp: { tiltBefore: tilt0, tiltAfter: await ev('atlas.rig.tilt ?? atlas.rig.gTilt'), cameraHeight: [Math.round(cam0), Math.round(await ev('atlas.cam.position.y'))] } });
await ev("atlas.go('commons')"); await sleep(8000); await ev('atlas.ui.hide()'); await tapOn('#b-walk'); await sleep(3000);
const y0 = await ev('atlas.cam.position.y'); const hasJump = await ev("!!document.querySelector('#jump')?.getBoundingClientRect().width");
await ev('window.__top=atlas.cam.position.y; window.__j=setInterval(()=>__top=Math.max(__top,atlas.cam.position.y),20)'); await tapOn('#jump'); await sleep(800);
out({ jumpButton: hasJump, roseBy: Math.round((await ev('__top') - y0) * 10) / 10, note: 'walking in the Commonlands' }); await ev('clearInterval(__j)');
await tapOn('#b-walk'); await tapOn('#b-more'); out({ helpButton: await tapOn('#sayno') , help: await ev("(()=>{const b=[...document.querySelectorAll('footer button')].find(b=>b.textContent.trim()==='Help'); if(b) b.click(); const h=document.querySelector('#help'); return h&&!h.hidden?h.innerText.slice(0,500):null})()") });
await stop(); process.exit(0);
