// How a visit goes: how long the page is in use, how soon the world can be used, which zones, quests and shopkeepers are opened, and what goes wrong. No cookies, and nothing is
// kept in the browser for this: the number of the visit lives in the page's memory only and is gone with it. What is typed in the search box is never sent. Any fault in here is
// swallowed: the map must not notice whether it works.
// When something goes wrong it also says which kind of browser and system it was, from the short lists below, and never the browser's whole description of itself.
const id = crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint8Array(16))].map((c) => c.toString(16).padStart(2, '0')).join('');
const names = ['Lowest', 'Very low', 'Low', 'Medium', 'High', 'Very high'];
/** the browser, the system, and the app the page is opened inside of: one word each out of these lists */
export function kind(u = navigator.userAgent, from = window.CAME ?? document.referrer, touch = navigator.maxTouchPoints) { const one = (l) => l.find(([r]) => r.test(u))?.[1] || '';
  const app = one([[/discord/i, 'Discord'], [/instagram/i, 'Instagram'], [/FBA[NV]|FB_IAB/, 'Facebook'], [/reddit/i, 'Reddit'], [/tiktok|musical_ly|bytedance/i, 'TikTok'], [/twitter/i, 'Twitter'], [/snapchat/i, 'Snapchat']]) || { 'com.discord': 'Discord', 'com.reddit.frontpage': 'Reddit', 'com.facebook.katana': 'Facebook' }[/^android-app:\/\/([\w.]+)/.exec(from)?.[1]] || (/; wv\)/.test(u) || /iPhone|iPad/.test(u) && !/Safari\//.test(u) ? 'other app' : '');
  const sys = /iPhone|iPad|iPod/.test(u) || /Macintosh/.test(u) && touch > 1 ? 'iOS' : one([[/Android/, 'Android'], [/Windows/, 'Windows'], [/CrOS/, 'ChromeOS'], [/Macintosh/, 'Mac'], [/Linux/, 'Linux']]) || 'other';
  return [app === 'other app' ? 'app' : one([[/Edg(e|A|iOS)?\//, 'Edge'], [/OPR\/|OPT\//, 'Opera'], [/SamsungBrowser/, 'Samsung'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari\//, 'Safari']]) || (app ? 'app' : 'other'), sys, app]; }
/** the first steps of a fault: names of functions, our own files and lines. Whatever comes from somewhere else, such as a program the browser or an app has put into the page, is only called that */
export function steps(stack) { return String(stack || '').split('\n').map((l) => { const f = /\/([\w.-]+\.js)[^\s)]*?:(\d+)(?::(\d+))?\)?$/.exec(l.trim()), n = /^\s*at (?:async )?([\w.$<>]+) \(|^([\w.$<>/]*)@/.exec(l); if (f && l.includes(location.origin)) return `${n?.[1] || n?.[2] || ''} ${f[1]}:${f[2]}${f[3] ? ':' + f[3] : ''}`.trim(); return n || f ? 'elsewhere' : ''; }).filter(Boolean).filter((l, i, a) => l !== 'elsewhere' || a[i - 1] !== l).slice(0, 5).join(' < '); }
/** where somebody came from: one word out of this list. Either what the link says, ?from=reddit, or else the site that led here. Its address is only looked at here, and never sent */
const SITES = [['reddit', /(^|\.)(reddit\.com|redd\.it)$|^com\.reddit/], ['discord', /(^|\.)discord(app)?\.com$|^com\.discord/], ['youtube', /(^|\.)(youtube\.com|youtu\.be)$|android\.youtube/], ['facebook', /(^|\.)(facebook\.com|fb\.me|messenger\.com)$|^com\.facebook/], ['p99wiki', /^wiki\.project1999\.com$/], ['p99forum', /(^|\.)project1999\.(com|org)$/], ['google', /(^|\.)google\.[a-z.]+$|^com\.google\.android\.(googlequicksearchbox|gm)$/],
  ['search', /(^|\.)(bing|duckduckgo|ecosia|qwant|startpage)\.(com|org)$|(^|\.)yahoo\.[a-z.]+$|^search\.brave\.com$/], ['twitch', /(^|\.)twitch\.tv$/], ['twitter', /(^|\.)(twitter\.com|x\.com|t\.co)$/], ['instagram', /(^|\.)instagram\.com$/], ['tiktok', /(^|\.)tiktok\.com$/], ['github', /(^|\.)github\.(com|io)$/]];
const SAID = { dc: 'discord', yt: 'youtube', fb: 'facebook', p99: 'p99forum', forum: 'p99forum', wiki: 'p99wiki', x: 'twitter' };
export function source(said, from = window.CAME ?? document.referrer /* who was sent on from an old address came from somewhere before that: tools/moved.js */, here = location.host) { if (said) { const s = said.toLowerCase(); return SAID[s] || SITES.find(([n]) => n === s)?.[0] || 'other'; } if (!from) return 'unknown'; let h = ''; try { h = new URL(from).host; } catch {} if (h === here) return 'own'; return SITES.find(([, r]) => r.test(h.replace(/:\d+$/, '')))?.[0] || 'other'; }
/** Gear is a page of its own: that it was opened, and from where. Nothing else is counted there */
export function gear(test, said) { if (performance.getEntriesByType?.('navigation')[0]?.type === 'reload') return; const b = JSON.stringify({ id, v: window.V?.version, kit: matchMedia('(pointer: coarse)').matches ? 'phone' : 'computer', test: test ? 1 : 0, e: [['gear', source(said), '', 0]] }); if (!navigator.sendBeacon?.('/api/visit', new Blob([b], { type: 'text/plain' }))) fetch('/api/visit', { method: 'POST', body: b, keepalive: true }).catch(() => {}); }
export function visit(app, test, said) {
  const list = []; let on = !document.hidden, since = performance.now(), used = 0, over = false, errors = 0;
  const send = () => { if (!list.length) return; const on3 = list.some((e) => e[4]) ? kind() : undefined, b = JSON.stringify({ id, v: window.V?.version, kit: matchMedia('(pointer: coarse)').matches ? 'phone' : 'computer', light: names[app.level + 1], test: test ? 1 : 0, on: on3, e: list.splice(0, 40) }); try { if (!navigator.sendBeacon('/api/visit', new Blob([b], { type: 'text/plain' }))) throw 0; } catch { fetch('/api/visit', { method: 'POST', body: b, keepalive: true }).catch(() => {}); } };
  const safe = (f) => (...a) => { try { f(...a); } catch {} }, add = (k, name = '', how = '', n = 0, x) => { if (list.length < 200) list.push(x ? [k, name, how, +n.toFixed(1), x] : [k, name, how, +n.toFixed(1)]); };
  // where one was and what one did, for a fault. What stands in the search box is taken out of it, should it have come along
  const place = () => { const r = app.rig; if (!r || app.ui?.live?.on /* where somebody plays is nobody's business */) return ''; const p = r.foot ? app.cam.position : r.T; return app.mode === 'world' ? (r.foot || r.D < 5000 ? app.zoneHere(p.x, p.z) || '' : '') : app.zoneIn || ''; };
  const state = () => { let zone = ''; try { zone = place(); } catch {} const r = app.rig; return { zone, did: !app.ready || app.busy ? 'loading' : r?.foot ? 'walking' : r?.anim || r?.free ? 'flying' : 'still', t: Math.round(performance.now() / 1000) }; };
  const plain = (t) => { const q = document.querySelector('#q')?.value.trim() || ''; return q.length > 1 ? String(t).split(q).join('…') : String(t); };
  const beat = () => { const t = performance.now(); if (on) used += (t - since) / 1000; since = t; if (used >= 1) { add('beat', '', '', used); used = 0; } };
  add('start', app.again ? 'again' : ''); if (!app.again) safe(() => add('from', source(said)))(); send();
  // shut the ordinary way or only laid aside: whoever is silent after neither has probably crashed
  addEventListener('pagehide', safe(() => { if (over) return; beat(); over = true; add('end'); send(); })); addEventListener('pageshow', safe((e) => { if (e.persisted) { over = false; on = true; since = performance.now(); add('show'); send(); } }));
  document.addEventListener('visibilitychange', safe(() => { beat(); on = !document.hidden; add(on ? 'show' : 'hide'); send(); }));
  setInterval(safe(() => { if (!on || over) return; beat(); send(); }), 60000);
  const fault = safe((m, src, line, stack) => { if (app.gone) return; /* what follows when the graphics have gone is no fault of its own */ if (errors++ < 5) { const s = steps(stack), f = /\/([\w.-]+\.js)/.exec(src || ''); add('error', plain(m).slice(0, 200), '', 0, { ...state(), file: f ? `${f[1]}${line ? ':' + line : ''}` : /[\w.-]+\.js:\d+/.exec(s)?.[0] || '', stack: plain(s) }); send(); } });
  addEventListener('error', (e) => { if (e.message) fault(e.message, e.filename, e.lineno, e.error?.stack); }); addEventListener('unhandledrejection', (e) => fault(e.reason?.message || 'rejected', '', 0, e.reason?.stack));
  // the graphics went, or could not be started: rescue.js tells, and may have done so before this was here
  { const tell = safe((k, why, card) => { add(k, plain(why || '').slice(0, 200), '', 0, { ...state(), card: card || '' }); send(); }); for (const n of app.news || []) tell(...n); app.news = { push: (n) => tell(...n) }; }
  // the world can be used from the first picture on
  const up = setInterval(safe(() => { if (!app.ready) return; clearInterval(up); add('ready', '', '', performance.now() / 1000); send(); watch(); }), 250);
  let sought = -1e9, was = '', now = '';
  function watch() { const u = app.ui, wrap = (o, k, f) => { const g = o?.[k]; if (typeof g === 'function') o[k] = function (...a) { try { f(...a); } catch {} return g.apply(this, a); }; };
    document.querySelector('#hits')?.addEventListener('click', () => sought = performance.now(), true); document.querySelector('#q')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sought = performance.now(); }, true);
    const how = () => app.rig.foot ? 'walk' : performance.now() - sought < 20000 ? 'search' : app.rig.free ? 'fly' : 'map'; let last = '';
    wrap(u, 'mob', (e) => { if (e?.shop && e.id !== last) add('shop', last = e.id, how()); }); wrap(u.quests, 'at', (q) => { if (q?.id && q.id !== last) add('quest', last = q.id, how()); });
    // the levels switched on, and a card that says how something is made or all that a craft makes
    wrap(app.levels, 'set', (v) => { if (v) add('levels', '', how()); }); if (app.levels.on) add('levels'); let made = ''; wrap(u.crafts, '_from', (k) => { const c = u.crafts, s = k.startsWith('item:') ? k.slice(5) : ''; if (s && s !== made && (c.crafts.some((x) => x.id === s) || c.made.get(c.names.get(s))?.length)) add('craft', made = s, how()); });
    // how far one gets with Live: one of seven words, and nothing out of the log
    { const l = u.live, step = safe((w) => add('live', w)); if (l) { const d = l.did || []; l.did = { push: step }; for (const w of d) step(w); } }
    // the line about Live and Gear: was it seen, and what was pressed in it. It can leave the page with Gear, so it is sent at once
    { const l = u.tip, step = safe((w) => { add('tip', w); send(); }); if (l) { const d = l.did; l.did = { push: step }; for (const w of d) step(w); } }
    // a zone counts when one has been in it, or close over it, for some seconds. With Live too, where it is the zone the map stands in: its name and nothing else
    setInterval(safe(() => { if (!on || app.busy) return; const r = app.rig, p = app.rig.foot ? app.cam.position : r.T, z = app.mode === 'world' ? (r.foot || r.D < 5000 ? app.zoneHere(p.x, p.z) : '') : app.zoneIn; if (z && z === now && z !== was) add('zone', was = z, how()); now = z || ''; }), 3000); }
}
