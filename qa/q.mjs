// Talk to the running page. node q.mjs [-f script.js] [-e "js"] [--shot file.jpg] [--reload] ... in order.
// Scripts run as async function bodies with Q (qa/inject.js) at hand; the returned value is printed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PORT = 9769, PICS = path.join(HERE, 'pics');
const t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(), logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type !== 'debug') logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description ?? '').join(' ')); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
const [VW, VH] = (process.env.QA_SIZE || '1000x640').split('x').map(Number); await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: false });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
const ready = async () => { for (let i = 0; i < 300; i++) { if ((await ev('!!window.atlas?.ready')) === true) break; await new Promise((r) => setTimeout(r, 200)); } if ((await ev('!!window.Q')) !== true) { const r = await ev(fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8')); if (String(r).startsWith('ERR')) console.log(r); } };
const A = process.argv.slice(2);
for (let i = 0; i < A.length; i++) {
  const a = A[i];
  if (a === '--reload') { await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await new Promise((r) => setTimeout(r, 800)); continue; }
  await ready();
  if (a === '--shot') { const f = path.join(PICS, A[++i]); await ev('Q.draw()'); const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); console.log('shot', f); continue; }
  if (a === '-e' || a === '-f') { const src = a === '-e' ? A[++i] : fs.readFileSync(path.resolve(HERE, A[++i]), 'utf8'); const args = []; while (i + 1 < A.length && A[i + 1].startsWith('@')) args.push(A[++i].slice(1)); const r = await ev(`(async(ARG)=>{${a === '-e' ? 'return ' : ''}${src}\n})(${JSON.stringify(args)})`); console.log(typeof r === 'string' ? r : JSON.stringify(r)); continue; }
}
if (logs.length) console.log(logs.filter((l) => !/X4000|GPU stall/.test(l)).slice(0, 8).join('\n').slice(0, 1500));
ws.close(); process.exit(0);
