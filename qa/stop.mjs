// close the QA Chrome the polite way, so chrome.mjs can delete its profile
const v = await (await fetch('http://127.0.0.1:9769/json/version')).json();
const ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
ws.send(JSON.stringify({ id: 1, method: 'Browser.close' })); await new Promise((r) => setTimeout(r, 800)); process.exit(0);
