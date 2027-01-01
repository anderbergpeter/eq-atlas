// The one way a headless Chrome is started here: const { p, end } = chrome(dir, [...flags, url]); end() closes it and removes all that it left.
// Started with an empty profile Chrome fetched all its components anew and unpacked them in Temp, where a browser that is ended by force leaves them: 26 GB in a few weeks.
// So it fetches nothing of its own, and its Temp lies inside the profile, which goes when it ends, also when the run has failed.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
export const EXE = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
export const QUIET = ['--disable-component-update', '--disable-background-networking', '--no-first-run'];
export function tidy(dir) { for (let i = 0; i < 40 && fs.existsSync(dir); i++) try { fs.rmSync(dir, { recursive: true, force: true }); } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150); /* it lets go of its files a moment after it has ended */ } return !fs.existsSync(dir); }
export function chrome(dir, args) { tidy(dir); const tmp = path.join(dir, 'temp'); fs.mkdirSync(tmp, { recursive: true });
  const p = spawn(EXE, ['--headless=new', '--user-data-dir=' + dir, ...QUIET, ...args], { stdio: 'ignore', env: { ...process.env, TEMP: tmp, TMP: tmp } }); let over = false;
  const end = () => { if (over) return; over = true; process.off('exit', end); if (process.platform === 'win32') spawnSync('taskkill', ['/PID', '' + p.pid, '/T', '/F'], { stdio: 'ignore' }); else p.kill(); if (!tidy(dir)) console.error('the browser left', dir, 'behind'); };
  process.on('exit', end); return { p, end }; }
