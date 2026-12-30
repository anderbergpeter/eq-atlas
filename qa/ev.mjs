// evaluate one expression in the test page: node qa/ev.mjs "expr"
const t = (await (await fetch('http://127.0.0.1:9769/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { console.log(JSON.stringify(d.result.result.value ?? d.result.exceptionDetails?.exception?.description ?? d.result.result)); process.exit(0); } };
ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: process.argv[2], awaitPromise: true, returnByValue: true } }));
