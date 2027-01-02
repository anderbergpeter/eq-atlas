// First in the pages of the site, put there by `node atlas/tools/site.mjs moved`. At one of the old addresses it sends one on at once to the same place at the new one, and what the browser keeps for the map and Gear goes along: behind the #, which no browser sends to a server.
// At the new address it takes that out of the address again. Only what is named here, only from an old address of ours, only once, and never over what is there already.
(() => {
  const NEW = '%NEW%', OLD = ['eq-atlas.abacs.workers.dev', 'anderbergpeter.github.io'], M = '~kept=';
  const KEYS = 'norrath-mine norrath-step norrath-gfx norrath-gfx-auto norrath-ultra nq norrath-look norrath-trees norrath-mobs norrath-shops norrath-quests norrath-tip eq-where eq-dress-own eq-dress-folk eq-dress-kept eq-dress-now eq-dress-points eq-dress-skills eq-live-voice eq-live-times eq-live-zoom'.split(' ');
  const L = location, i = L.hash.indexOf(M), hash = i < 0 ? L.hash : L.hash.slice(0, i), host = (u) => { try { return new URL(u).host; } catch { return ''; } };
  if (OLD.includes(L.host)) {
    const o = { from: host(document.referrer) }; try { for (const k of KEYS) { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } } catch { /* nothing may be kept here */ }
    const s = encodeURIComponent(JSON.stringify(o)); L.replace(NEW + L.pathname.replace(/^(\/eq-atlas)?(\/atlas)?(?=\/|$)/, '') + L.search + (s.length < 4e5 ? (hash || '#') + M + s : hash));
  } else if (i >= 0) {
    const s = L.hash.slice(i + M.length); history.replaceState(history.state, '', L.pathname + L.search + (hash === '#' ? '' : hash)); if (!OLD.includes(host(document.referrer))) return;
    try { const o = JSON.parse(decodeURIComponent(s)); window.CAME = typeof o.from === 'string' && o.from ? 'https://' + o.from + '/' : ''; /* which site a visitor came from, for the counting */
      if (localStorage.getItem('eq-moved') === null) { let n = 0; for (const k of KEYS) if (typeof o[k] === 'string' && localStorage.getItem(k) === null) { localStorage.setItem(k, o[k]); n++; } if (n) localStorage.setItem('eq-moved', '1'); } } catch { /* then one begins anew */ }
  }
})();
