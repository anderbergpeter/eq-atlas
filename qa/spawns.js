// the spawn layer: press P and count what shows. @zone ('' = the whole world)
const [z] = ARG, a = atlas;
if (z) { a.go(z, true); await Q.draw(5000); }
const shown = () => [...document.querySelectorAll('#labels .spawn')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .1 && r.width && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; });
const btn = document.querySelector('#b-spawns'); if (btn.getAttribute('aria-pressed') !== 'true') dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', key: 'p' }));
await Q.draw(2500);
const l = shown(), r = l.map((e) => e.getBoundingClientRect()); let over = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].left < r[j].right - 2 && r[j].left < r[i].right - 2 && r[i].top < r[j].bottom - 2 && r[j].top < r[i].bottom - 2) over++;
const names = l.map((e) => e.textContent.trim()), all = [...document.querySelectorAll('#labels > *')].filter((e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden').map((e) => e.textContent.trim());
const twice = names.filter((n) => all.filter((m) => m === n).length > 1);
return { pressed: btn.getAttribute('aria-pressed'), shown: l.length, overlapping: over, shownTwice: [...new Set(twice)].slice(0, 6), sample: names.slice(0, 6) };
