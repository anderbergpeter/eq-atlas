// after every test, also a failed one: close the test browser, remove its profile and the pictures taken. node qa/done.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try { const v = await (await fetch('http://127.0.0.1:9769/json/version')).json(); const ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); ws.send(JSON.stringify({ id: 1, method: 'Browser.close' })); await sleep(3000); } catch {}
const gone = (p) => { try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { console.log('left behind', p, e.code); } };
/* Chrome holds its files for a moment after closing: try until it is gone */
const profile = path.join(os.tmpdir(), 'eqatlas-qa-profile');
for (let i = 0; i < 20 && fs.existsSync(profile); i++) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { await sleep(1000); } }
if (fs.existsSync(profile)) console.log('profile left behind: ' + profile);
/* pictures that REPORT.md points to are kept */
const keep = /^(cmp$|mod\d|fit|qa-)/;
for (const [dir, all] of [['qa/quest/pics', true], ['qa/pics', false]]) { fs.mkdirSync(dir, { recursive: true }); for (const n of fs.readdirSync(dir)) if (all || !keep.test(n)) gone(path.join(dir, n)); }
gone('qa/models/orig'); /* taken out of the game client, made again by qa/models/extract.mjs */
