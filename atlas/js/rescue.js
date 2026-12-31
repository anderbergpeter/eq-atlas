// When the graphics card lets go of the page, or never answers. A browser takes the 3D graphics away when its driver starts anew, when the memory runs out or when the computer has slept: the
// picture is then gone for good, since what lay on the card is not kept anywhere else. So the page starts itself again, once, where one was and a step lower. If that does not help within five
// minutes it says what one can do, and never goes round in circles.
const K = 'norrath-lost', REST = 3e5, coarse = () => matchMedia('(pointer: coarse)').matches;
const read = () => { try { return JSON.parse(sessionStorage.getItem(K)) || {}; } catch { return {}; } };
/** kept for this tab only. False when the browser keeps nothing: then the page could not know that it has tried already, and does not start itself again */
const keep = (m) => { try { const s = JSON.stringify(m); sessionStorage.setItem(K, s); return sessionStorage.getItem(K) === s; } catch { return false; } };
/** what was written down when the graphics went: { at, auto: when the page last started itself again, q: no step higher than this, back: where one was } */
export const LOST = read();
/** did the page start itself this time? Only for the counting */
export const AGAIN = !!LOST.now; if (AGAIN) { delete LOST.now; keep(LOST); }
/** one has chosen a step oneself: that counts from now on */
export function chosen() { const m = read(); if (m.q === undefined) return; delete m.q; delete LOST.q; keep(m); }
/** back where one was: from now on an ordinary reload is an ordinary one */
export function landed() { const m = read(); if (!m.back) return; delete m.back; keep(m); }
const seen = () => document.hidden ? new Promise((k) => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); k(); } }; document.addEventListener('visibilitychange', f); }) : Promise.resolve();
/** where one is, for the start after this one */
function where(a) { const r = a.rig, w = a.walk; if (!a.ready || !r) return LOST.back; const p = w.p, n = (v) => +v.toFixed(2); return { zone: a.mode === 'world' ? '' : a.zoneIn || '', foot: w.on ? [n(p.x), n(p.y), n(p.z), n(w.yaw)] : 0, see: (r.anim ? [r.anim.T1.x, r.anim.T1.z, r.anim.D1, r.anim.y1, r.anim.l1] /* on the way: there */ : [r.T.x, r.T.z, r.D, r.yaw, r.tilt]).map(n) }; }
export function guard(a, canvas) {
  /* why the browser says no, and the name of the card in its words */ canvas.addEventListener('webglcontextcreationerror', (e) => { a.why = e.statusMessage || a.why; });
  let again; const back = new Promise((k) => { again = k; }); canvas.addEventListener('webglcontextrestored', () => again());
  canvas.addEventListener('webglcontextlost', async (e) => { e.preventDefault(); /* or the browser never gives it back */ if (a.gone) return; a.gone = true; (a.news ||= []).push(['lost', e.statusMessage || '', a.card]); const m = read(), had = Number.isFinite(a.level) ? a.level : 2; if (!document.hidden) a._trace?.(); m.at = Date.now(); m.q = Math.max(-1, Math.min(had - 1, m.q ?? 4)); m.back = where(a); if (a.auto && a.card) try { localStorage.setItem('norrath-gfx-auto', JSON.stringify({ q: m.q, at: Date.now(), card: a.card })); } catch {}
    if (a.to && !a.met) try { history.replaceState(null, '', '#' + a.to); } catch {} /* on the way to somebody, and not there yet */
    let ok = keep(m); await seen(); if (Date.now() - (m.auto || 0) < REST || !ok) return trouble('again');
    say('The graphics card let go of the map. It starts again in a moment.'); /* the browser says when it will give the graphics out again: a new start before that would be in vain */ await Promise.race([back, new Promise((k) => setTimeout(k, 2500))]); await seen(); m.auto = Date.now(); m.now = 1; if (keep(m)) location.reload(); else trouble('again'); });
}
const box = () => { let b = document.querySelector('#gone'); if (!b) { b = document.createElement('div'); b.id = 'gone'; document.body.append(b); } if (document.pointerLockElement) document.exitPointerLock(); return b; };
function say(t) { const b = box(); b.setAttribute('role', 'status'); b.innerHTML = '<p></p>'; b.firstChild.textContent = t; }
/** the graphics could not be started: the older kind may still know the name of the card */
export function none(a) { let card = ''; try { const g = document.createElement('canvas').getContext('webgl'); card = g?.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER) || ''; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {} (a.news ||= []).push(['nogl', a.why || '', card]); trouble('none'); }
/** why: 'again', the graphics went a second time; 'none', they could not be started at all */
export function trouble(why) { const b = box(), phone = coarse(); b.setAttribute('role', 'alertdialog'); b.setAttribute('aria-labelledby', 'goneh'); document.querySelector('#intro')?.remove();
  b.innerHTML = `<h2 id="goneh">${why === 'none' ? 'The 3D graphics could not start' : 'The graphics stopped again'}</h2><p>${why === 'none' ? 'The map is drawn by the graphics card, and this browser gives no access to it right now.' : 'The browser has lost contact with the graphics card twice in a short time.'} This usually helps:</p><ul>${(phone ? ['Close other apps and tabs, and close the browser completely. Then open it again.', 'Update the browser and the system of the phone.', 'Try another browser, and open the map there and not inside another app.'] : ['Close the browser completely, all its windows, and open it again.', 'Update the driver of the graphics card, and restart the computer.', 'Try another browser, for example Chrome, Edge or Firefox.', 'See that graphics acceleration is turned on in the settings of the browser, under System.']).map((t) => `<li>${t}</li>`).join('')}</ul><button class="pill go" type="button">Try again in the lowest graphics</button><p class="cred" role="status"></p>`;
  /* Chrome and Edge hold the graphics back for two minutes when their graphics have stopped twice or more, and whoever loads the page anew meanwhile may see nothing: so the box asks now and then, and tells when they are back */
  const go = b.querySelector('button'), line = b.querySelector('.cred'), answers = () => { let gl = null; try { gl = document.createElement('canvas').getContext('webgl2'); } catch {} const ok = !!gl && !gl.isContextLost(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return ok; };
  let ok = answers(); if (!ok) { line.textContent = Date.now() - (read().at || 0) < 600000 ? 'The browser holds the graphics back right now, often for about two minutes after a stop. This box tells when they are back.' : 'No contact with the graphics card yet. This box tells when there is.'; const t = setInterval(() => { if (document.hidden || !answers()) return; ok = true; clearInterval(t); line.textContent = 'The graphics are back. Press the button.'; }, 8000); }
  go.onclick = () => { if (!ok && !answers()) { line.textContent = 'Not yet. Load the page anew once, or wait until this box says that the graphics are back.'; return; } keep({ ...read(), q: -1 }); location.reload(); }; go.focus({ preventScroll: true }); }
