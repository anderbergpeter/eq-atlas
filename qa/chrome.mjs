// One headless Chrome that stays up with the atlas loaded; q.mjs talks to it. node chrome.mjs; end it with node stop.mjs
// Its profile folder is deleted when it closes, and a left one before it starts.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const PORT = 9769, dir = path.join(os.tmpdir(), 'eqatlas-qa-profile') /* the one profile of this chat, also used by perf.mjs */;
const wipe = () => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { console.log('profile left behind: ' + e.code); } };
try { await fetch(`http://127.0.0.1:${PORT}/json/version`); console.log('port taken: ' + PORT); process.exit(1); } catch {} /* another session's browser must not be driven */
wipe();
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const p = spawn(exe, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + dir, '--window-size=1000,640', '--use-angle=d3d11', ...(process.env.ARC ? ['--force_low_power_gpu'] : ['--force_high_performance_gpu', '--use-adapter-luid=0,76133']), '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--disable-component-update', '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
console.log('chrome pid', p.pid); p.on('exit', (c) => { console.log('chrome exit', c); wipe(); process.exit(0); });
process.on('SIGTERM', () => { p.kill(); process.exit(0); }); process.on('SIGINT', () => { p.kill(); process.exit(0); });
/* a forgotten browser closes itself and takes its profile with it */
setTimeout(() => p.kill(), (+process.env.MIN || 45) * 60000);
