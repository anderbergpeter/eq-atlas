// run an expression in the test page, then picture it: node qa/shot.mjs name "expr"
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send('Runtime.evaluate', { expression: process.argv[3], awaitPromise: true, returnByValue: true });
console.log(JSON.stringify(r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description ?? null));
const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.mkdirSync('qa/pics/shot', { recursive: true }); fs.writeFileSync(`qa/pics/shot/${process.argv[2]}.jpg`, Buffer.from(s.result.data, 'base64'));
ws.close();
