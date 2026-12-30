// a phone in the headless Chrome: own tab, touch and a narrow screen; a probe for text and boxes that stick out
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const HERE = path.dirname(fileURLToPath(import.meta.url)), PICS = path.join(HERE, 'pics', 'phone'); fs.mkdirSync(PICS, { recursive: true });
export const PHONES = { se: [320, 568], small: [360, 740], mid: [390, 844], big: [430, 932], land: [844, 390], landsmall: [667, 375], tablet: [768, 1024] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// in the page: everything that leaves its box or the screen
const PROBE = `window.__probe = (sel) => {
  const out = [], W = innerWidth, H = innerHeight, seen = new Set();
  const name = (e) => { let n = e.tagName.toLowerCase(); if (e.id) n += '#' + e.id; else if (e.classList.length) n += '.' + [...e.classList].join('.'); const p = e.closest('[id]'); return p && p !== e ? '#' + p.id + ' ' + n : n; };
  const shown = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const add = (kind, e, px, text) => { const k = kind + name(e); if (seen.has(k)) return; seen.add(k); out.push({ kind, el: name(e), px: Math.round(px), text: (text || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 70) }); };
  for (const root of document.querySelectorAll(sel)) {
    if (!shown(root)) continue;
    const box = root.getBoundingClientRect();
    if (box.right > W + 1) add('box past right edge', root, box.right - W); if (box.left < -1) add('box past left edge', root, -box.left);
    if (box.bottom > H + 1) add('box past bottom', root, box.bottom - H); if (box.top < -1) add('box past top', root, -box.top);
    for (const e of [root, ...root.querySelectorAll('*')]) {
      if (!shown(e) || e.closest('svg') !== null) continue;
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      const scrollsX = /auto|scroll/.test(s.overflowX);
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) {
        if (s.textOverflow === 'ellipsis') add('cut with dots', e, e.scrollWidth - e.clientWidth);
        else if (scrollsX) add('scrolls sideways', e, e.scrollWidth - e.clientWidth);
        else if (s.overflowX === 'hidden') add('cut off sideways', e, e.scrollWidth - e.clientWidth);
        else if (s.display !== 'inline') add('content wider than box', e, e.scrollWidth - e.clientWidth);
      }
      // the words themselves: past the card, or past the screen
      for (const n of e.childNodes) { if (n.nodeType !== 3 || !n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const t of g.getClientRects()) {
        let inside = false; for (let p = e; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth + 1) { inside = true; break; }
        if (inside) continue;
        if (t.right > box.right + 1) add('text outside its card', e, t.right - box.right, n.textContent); else if (t.right > W + 1) add('text off screen', e, t.right - W, n.textContent); else if (t.left < box.left - 1) add('text outside its card (left)', e, box.left - t.left, n.textContent);
      } }
      // words of one cell running into the next
      if (/^(DT|DD|TD)$/.test(e.tagName) && e.nextElementSibling) { const nr = e.nextElementSibling.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(e); for (const t of g.getClientRects()) if (t.right > nr.left + 1 && t.left < nr.right && t.bottom > nr.top + 2 && t.top < nr.bottom - 2 && nr.left > r.left) add('text runs into the next cell', e, t.right - nr.left); }
    }
  }
  return out;
};
window.__over = (a, b) => { const p = document.querySelector(a), q = document.querySelector(b); if (!p || !q) return 0; for (const e of [p, q]) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return 0; } const r = p.getBoundingClientRect(), t = q.getBoundingClientRect(); const w = Math.min(r.right, t.right) - Math.max(r.left, t.left), h = Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top); return w > 1 && h > 1 ? Math.round(w) + 'x' + Math.round(h) : 0; }; 1`;
export async function phone(url = 'http://localhost:8141/atlas/?q=0', size = 'mid') {
  const made = await (await fetch('http://127.0.0.1:9760/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(made.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), errors = []; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
  const send = (method, params = {}, ms = 90000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { pend.delete(i); r({ timeout: true }); }, ms); pend.set(i, (d) => { clearTimeout(t); r(d); }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.timeout) return 'ERR timeout'; if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' });
  const size_ = async (s) => { const [w, h] = PHONES[s]; await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true, screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } }); await sleep(600); };
  await size_(size);
  const go = async (u, ready) => { await send('Page.navigate', { url: u }); await sleep(900); for (let i = 0; i < 200; i++) { if ((await ev(ready)) === true) break; await sleep(300); } await ev(PROBE); };
  await go(url, url.includes('/named/') ? "!!window.gallery && !!document.querySelector('#card h2')" : "!!window.atlas?.ready && !!document.querySelector('#intro')?.classList.contains('gone')");
  const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 78 }); if (s.result) fs.writeFileSync(path.join(PICS, n + '.jpg'), Buffer.from(s.result.data, 'base64')); };
  const close = async () => { await fetch('http://127.0.0.1:9760/json/close/' + made.id); ws.close(); };
  return { ev, send, shot, size: size_, go, close, errors, sleep };
}
