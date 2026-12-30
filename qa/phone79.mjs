// simulated phone: many named one after the other, slowly (MODE=slow) or in quick picks (MODE=quick), as the page does when one taps.
// SITE, TAG, IDS, MODE from the environment; one line per pick. node qa/phone79.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const SITE = process.env.SITE || 'http://localhost:8141/atlas/', TAG = process.env.TAG || 'new', MODE = process.env.MODE || 'slow';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(), errs = [];
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errs.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text || '').slice(0, 200)); else if (d.method === 'Inspector.targetCrashed') { console.log('PAGE CRASHED'); process.exit(1); } };
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mem = () => { const out = execFileSync('pwsh', ['-NoProfile', '-Command', "$a=Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\"; $root=($a | Where-Object { $_.CommandLine -like '*remote-debugging-port=9760*' -and $_.CommandLine -notlike '*--type=*' }).ProcessId; $kids=$a | Where-Object { $_.ParentProcessId -in $root }; $sum={ param($k) [math]::Round((($kids | Where-Object { $_.CommandLine -like \"*--type=$k*\" } | ForEach-Object { (Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue).PrivateMemorySize64 }) | Measure-Object -Sum).Sum/1MB) }; \"$(& $sum 'renderer') $(& $sum 'gpu-process')\""]).toString().trim().split(' ').map(Number); return { page: out[0], gpu: out[1] }; };
await send('Runtime.enable'); await send('Page.enable'); await send('Inspector.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
await send('Page.navigate', { url: SITE + '?r=' + Date.now() }); await sleep(2500);
for (let i = 0; i < 200 && !(await ev('!!document.querySelector("#intro button, .open, #enter") || !!window.atlas?.ready')); i++) await sleep(300);
await send('Page.navigate', { url: SITE + '?open&r=' + Date.now() }); await sleep(2500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready && !!window.atlas?.mobs?.ready')) !== true; i++) await sleep(300);
await sleep(3000);
console.log('version', await ev('window.V.version'), 'coarse', await ev("matchMedia('(pointer: coarse)').matches"), 'mem', JSON.stringify(mem()));
const WANT = (process.env.IDS || 'lord-nagafen,lady-vox,cazic-thule,innoruuk,gorenaire,severilous,talendor,faydedar,trakanon,venril-sathir,king-tormax,derakor-the-vindicator,avatar-of-war,the-statue-of-rallos-zek,derakor-the-vindicator,lord-yelinak,zlandicar,klandicar,sontalak,wuoshi,phara-dar,silverwing,xygoz,phinigel-autropos,master-yael,gerot-kastane,keeper-of-souls,quillmane,equestrielle,lord-bergurgle,dain-frostreaver-iv,kelorek-dar,kerafyrm,ventani-the-warder,the-final-arbiter,severilous,gorenaire,lord-nagafen,avatar-of-war,king-tormax,derakor-the-vindicator').split(',');
const have = await ev(`(()=>{ const M=atlas.mobs; return ${JSON.stringify(WANT)}.filter(i=>M.find(i)) })()`);
console.log('picks', have.length, 'unknown', WANT.filter((w) => !have.includes(w)).join(' '));
fs.mkdirSync(`qa/pics/p79/${TAG}-${MODE}`, { recursive: true });
const state = (m) => `(()=>{ const A=atlas, M=A.mobs, e=M.find('${m}'), S=A.structs, f=M.out.get(e), c=A.cam; let seen=null; if(f){ const v=f.pos.clone(); v.y+=f.h*.5; v.project(c); seen=v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1 } const z=S.I[e.zone]? (S.live.get(e.zone)?.ready?1:0) : null; return { body:!!f, inView:seen, zone:z, busy:!!A.busy, fly:!!A.rig.anim, out:M.out.size, zones:[...S.live.keys()].length, tiles:A.terrain.tiles.size, geo:A.r.info.memory.geometries, tex:A.r.info.memory.textures, goal:M.goal?.id, card:A.ui.card } })()`;
let n = 0, peak = 0;
for (const m of have) {
  n++;
  const before = await ev('(()=>({busy:!!atlas.busy}))()');
  await ev(`(()=>{ atlas.mobs.go(atlas.mobs.find('${m}')); return 1 })()`);
  if (MODE === 'quick') { await sleep(Number(process.env.GAP || 1200)); const s = await ev(state(m)); console.log(n, m, 'wasBusy', before.busy, 'taken', s.goal === m, JSON.stringify(s)); }
  else {
    const t0 = Date.now(); for (let k = 0; k < 250; k++) { const s = await ev('(()=>!!(atlas.busy||atlas.rig.anim))()'); if (!s && k > 3) break; await sleep(100); }
    const arr = await ev(state(m)); const tArr = ((Date.now() - t0) / 1000).toFixed(1); await sleep(1000); const s1 = await ev(state(m)); await sleep(3500); const s4 = await ev(state(m));
    let late = null; if (!s4.body || s4.zone === 0) { await sleep(8000); late = await ev(state(m)); }
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 }); fs.writeFileSync(`qa/pics/p79/${TAG}-${MODE}/${String(n).padStart(2, '0')}-${m}.jpg`, Buffer.from(shot.result.data, 'base64'));
    console.log(n, m, 'arrived', tArr, 's body/view/zone', [arr, s1, s4].map((s) => `${+s.body}${s.inView === null ? '-' : +s.inView}${s.zone ?? '-'}`).join(' '), 'out', s4.out, 'zones', s4.zones, 'tiles', s4.tiles, 'geo', s4.geo, 'tex', s4.tex, late ? 'LATE ' + JSON.stringify(late) : '');
  }
  if (n % 3 === 0) { const q = mem(); peak = Math.max(peak, q.page); console.log('   mem', JSON.stringify(q)); }
}
if (MODE === 'quick') { await sleep(20000); const last = have[have.length - 1]; const s = await ev(state(await ev('atlas.mobs.goal.id'))); console.log('end: last pick', last, 'goal', s.goal, JSON.stringify(s)); const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/p79/${TAG}-quick-end.jpg`, Buffer.from(shot.result.data, 'base64')); }
const end = mem(); console.log('end mem', JSON.stringify(end), 'peak page', Math.max(peak, end.page), 'errors', errs.length, [...new Set(errs)].slice(0, 4).join(' || '));
ws.close(); process.exit(0);
