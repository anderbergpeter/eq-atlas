// How a visit goes: how long the page is in use, how soon the world can be used, which zones, quests and shopkeepers are opened, and what goes wrong. No cookies, and nothing is
// kept in the browser for this: the number of the visit lives in the page's memory only and is gone with it. What is typed in the search box is never sent. Any fault in here is
// swallowed: the map must not notice whether it works.
const id = crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint8Array(16))].map((c) => c.toString(16).padStart(2, '0')).join('');
const names = ['Lowest', 'Very low', 'Low', 'Medium', 'High', 'Very high'];
export function visit(app, test) {
  const list = []; let on = !document.hidden, since = performance.now(), used = 0, over = false, errors = 0;
  const send = () => { if (!list.length) return; const b = JSON.stringify({ id, v: window.V?.version, kit: matchMedia('(pointer: coarse)').matches ? 'phone' : 'computer', light: names[app.level + 1], test: test ? 1 : 0, e: list.splice(0, 40) }); try { if (!navigator.sendBeacon('/api/visit', new Blob([b], { type: 'text/plain' }))) throw 0; } catch { fetch('/api/visit', { method: 'POST', body: b, keepalive: true }).catch(() => {}); } };
  const safe = (f) => (...a) => { try { f(...a); } catch {} }, add = (k, name = '', how = '', n = 0) => { if (list.length < 200) list.push([k, name, how, +n.toFixed(1)]); };
  const beat = () => { const t = performance.now(); if (on) used += (t - since) / 1000; since = t; if (used >= 1) { add('beat', '', '', used); used = 0; } };
  add('start'); send();
  // shut the ordinary way or only laid aside: whoever is silent after neither has probably crashed
  addEventListener('pagehide', safe(() => { if (over) return; beat(); over = true; add('end'); send(); })); addEventListener('pageshow', safe((e) => { if (e.persisted) { over = false; on = true; since = performance.now(); add('show'); send(); } }));
  document.addEventListener('visibilitychange', safe(() => { beat(); on = !document.hidden; add(on ? 'show' : 'hide'); send(); }));
  setInterval(safe(() => { if (!on || over) return; beat(); send(); }), 60000);
  const fault = safe((m, src, line) => { if (errors++ < 5) { add('error', `${m}${src ? ` ${src}${line ? ':' + line : ''}` : ''}`.slice(0, 300)); send(); } });
  addEventListener('error', (e) => { if (e.message) fault(e.message, e.filename, e.lineno); }); addEventListener('unhandledrejection', (e) => fault(e.reason?.message || 'rejected', (/https?:\S+\.js[^\s)]*/.exec(e.reason?.stack || '') || [''])[0]));
  let lost = false; const gl = setInterval(safe(() => { const c = app.r?.domElement; if (!c) return; clearInterval(gl); c.addEventListener('webglcontextlost', safe(() => { if (!lost) { lost = true; add('lost'); send(); } }), true); }), 500);
  // the world can be used from the first picture on
  const up = setInterval(safe(() => { if (!app.ready) return; clearInterval(up); add('ready', '', '', performance.now() / 1000); send(); watch(); }), 250);
  let sought = -1e9, was = '', now = '';
  function watch() { const u = app.ui, wrap = (o, k, f) => { const g = o?.[k]; if (typeof g === 'function') o[k] = function (...a) { try { f(...a); } catch {} return g.apply(this, a); }; };
    document.querySelector('#hits')?.addEventListener('click', () => sought = performance.now(), true); document.querySelector('#q')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sought = performance.now(); }, true);
    const how = () => app.rig.foot ? 'walk' : performance.now() - sought < 20000 ? 'search' : app.rig.free ? 'fly' : 'map'; let last = '';
    wrap(u, 'mob', (e) => { if (e?.shop && e.id !== last) add('shop', last = e.id, how()); }); wrap(u.quests, 'at', (q) => { if (q?.id && q.id !== last) add('quest', last = q.id, how()); });
    // a zone counts when one has been in it, or close over it, for some seconds
    setInterval(safe(() => { if (!on || app.busy) return; const r = app.rig, p = app.rig.foot ? app.cam.position : r.T, z = app.mode === 'world' ? (r.foot || r.D < 5000 ? app.zoneHere(p.x, p.z) : '') : app.zoneIn; if (z && z === now && z !== was) add('zone', was = z, how()); now = z || ''; }), 3000); }
}
