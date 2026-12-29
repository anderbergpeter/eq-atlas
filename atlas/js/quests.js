// Quests: the card with the steps, what the cards of figures and zones say about them, and what the search finds.
// data/quests.json is the short list, read at the first search or card; data/quests/<id>.json is one quest, read when it is opened. Both are checked by tools/quests.mjs
import { plain } from './mobs.js';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { epic: 'Epic quest' }, GROUP = { epic: 'Class epics' };
const get = (f) => fetch(`./data/${f}?v=${window.V?.js || ''}${window.V?.data || ''}`).then((r) => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); });
const steps = (l) => l.length > 4 ? `${l.length} steps` : `step${l.length > 1 ? 's' : ''} ${l.join(', ')}`;
export class Quests {
  constructor(ui) { this.ui = ui; this.app = ui.app; this.all = new Map(); this.list = null;
    // a quest and its step have an address of their own, so that a bookmark finds the way back; nothing is kept in the browser
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h.startsWith('quest/') && h !== this.here) this.open(...this.part(h)); }); }
  part(h) { const [, id, n] = h.split('/'); return [id, +n || 0]; }
  load() { return this.wait ||= get('quests.json').then((l) => { this.list = l; for (const q of l) q.key = plain(q.name + ' ' + q.classes.join(' ') + ' ' + q.kind + ' quest'); }).catch((e) => { this.wait = null; throw e; }); }
  async quest(id) { if (!this.all.has(id)) { const q = await get(`quests/${id}.json`); q.steps = q.parts.flatMap((p) => p.steps); this.all.set(id, q); } return this.all.get(id); }
  /** the one of the named or of the shopkeepers that has this name and lives there, if it has a figure */
  figure(who, zone) { const n = plain(who); return who ? this.app.mobs.list.find((e) => e.zone === zone && plain(e.name) === n) : null; }

  // ---- the cards of others
  /** the quests a figure takes part in, into its card */
  ofFigure(box, e) { this._fill(box, 'Quests', (q) => { const w = q.who[e.zone]; for (const k in w || {}) if (plain(k) === plain(e.name)) return w[k]; return null; }); }
  /** the quests that lead through a zone */
  ofZone(box, s) { this._fill(box, 'Quests here', (q) => q.who[s] && [...new Set(Object.values(q.who[s]).flat())].sort((a, b) => a - b)); }
  _fill(box, title, at) { this.load().then(() => { if (!box?.isConnected) return; const l = this.list.map((q) => [q, at(q)]).filter((x) => x[1]?.length); if (!l.length) return; box.innerHTML = `<h3>${title}</h3><div class="links">${l.map(([q, n]) => `<button data-q="${esc(q.id)}" data-n="${n[0]}"><span>!</span>${esc(q.name)}<small>${steps(n)}</small></button>`).join('')}</div>`; box.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => this.open(b.dataset.q, +b.dataset.n, false); }); }).catch((e) => console.error('quests', e)); }

  // ---- the search: [rank, row], as the other finds in ui.js
  find(t) { if (!this.list || t.length < 2) return []; const w = t.split(/\s+/), fits = (s) => { const k = plain(s); return w.every((x) => k.includes(x)); }, out = [], few = [];
    if (t.length > 2 && ['quests', 'epics', 'all quests'].some((k) => k.startsWith(t))) out.push([0, { long: 'All quests', quests: true, small: `${this.list.length} so far` }]);
    for (const q of this.list) { const n = plain(q.name); if (w.every((x) => q.key.includes(x))) out.push([n.startsWith(t) ? 0 : n.split(' ').some((x) => x.startsWith(t)) ? 1 : 2, { long: q.name, quest: q.id, small: `${KIND[q.kind] || 'Quest'}, ${q.rewards.join(', ')}` }]);
      if (t.length < 3) continue; for (const r of q.rewards) if (fits(r)) out.push([1.4, { long: r, quest: q.id, small: `Reward of ${q.name}` }]);
      for (const z in q.who) for (const [who, n] of Object.entries(q.who[z])) if (who && fits(who) && !this.figure(who, z)) few.push([2.2, { long: who, quest: q.id, step: n[0], small: `${q.name}, ${this.app.Z[z].long}` }]);
      for (const i of q.items) if (fits(i)) few.push([2.6, { long: i, quest: q.id, item: i, small: `Needed for ${q.name}` }]); }
    return out.concat(few.slice(0, 12)); }
  async pick(z) { if (z.quests) return this.book(); let n = z.step || 0; if (z.item) { const q = await this.quest(z.quest); n = q.steps.findIndex((s) => s.get?.includes(z.item) || s.give?.includes(z.item)) + 1; } this.open(z.quest, n, n > 0); }

  // ---- the cards
  _panel(html, card) { const u = this.ui, p = document.querySelector('#panel'); if (u.card !== card) this.app.rig.release(); u.card = card; p.hidden = false; p.scrollTop = 0; p.innerHTML = '<button class="x" aria-label="Close">×</button>' + html; p.querySelector('.x').onclick = () => u.hide(); return p; }
  /** all of them, by kind */
  async book() { await this.load(); const by = {}; for (const q of this.list) (by[q.kind] ||= []).push(q); const p = this._panel(`<h2>Quests</h2><p class="where">Follow one from step to step over the map</p>${Object.entries(by).map(([k, l]) => `<h3>${GROUP[k] || 'More quests'}</h3><div class="links">${l.map((q) => `<button data-q="${esc(q.id)}"><span>!</span>${esc(q.name)}<small>${esc(q.rewards[0])}</small></button>`).join('')}</div>`).join('')}<p class="fine">More are on their way, zone by zone.</p>`, 'quests'); p.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => this.open(b.dataset.q); }); }
  /** the card of a quest. n: the step one is at, from 1; fly: go there as well */
  async open(id, n = 0, fly = n > 0) { let q; const mine = this.asked = {}; try { q = await this.quest(id); } catch (e) { console.error('quest', e); this.ui.brief('That quest could not be read.'); return; } if (mine !== this.asked) return; const Z = this.app.Z, say = q.steps.some((s) => s.say); let i = 0;
    const first = (item, k) => q.steps.findIndex((s, j) => j < k && s.get?.includes(item)) + 1, things = (l, k) => l.map((x) => { const f = k == null ? 0 : first(x, k); return `<b>${esc(x)}</b>${f ? ` <button class="from" data-n="${f}" title="Where it comes from">step ${f}</button>` : ''}`; }).join(', ');
    const step = (s) => { const k = ++i; return `<li data-step="${k}"><button class="num" data-n="${k}" aria-label="Go to step ${k}">${k}</button><div><p>${s.optional ? '<i>Not needed.</i> ' : ''}${esc(s.do)}</p>${s.say ? `<div class="say">${s.say.map((t) => `<button data-say="${esc(t)}" title="Copy"><q>${esc(t)}</q><span>Copy</span></button>`).join('')}</div>` : ''}${s.give ? `<p class="io">Hand in: ${things(s.give, k - 1)}</p>` : ''}${s.get ? `<p class="io">You get: ${things(s.get)}</p>` : ''}${s.note ? `<p class="io">${esc(s.note)}</p>` : ''}${s.unsure ? `<p class="io unsure">Not certain: ${esc(s.unsure)}</p>` : ''}<div class="to">${s.at.map(([w, z, l], j) => `<button data-n="${k}" data-at="${j}"><span>→</span>${esc(w ? w + ', ' : '')}${esc(Z[z].long)}${l ? `<small>${l.join(', ')}</small>` : ''}</button>`).join('')}</div></div></li>`; };
    const p = this._panel(`<h2>${esc(q.name)}</h2><p class="where">${KIND[q.kind] || 'Quest'}, ${esc(q.classes.join(', '))}</p><table><tr><td>Level</td><td>${esc(q.level)}</td></tr><tr><td>Starts with</td><td>${esc(q.start[0])}, ${esc(Z[q.start[1]].long)}</td></tr><tr><td>Reward</td><td>${esc(q.rewards.join(', '))}</td></tr></table><p>${esc(q.about)}</p>${q.unsure ? `<p class="unsure">Not certain: ${esc([].concat(q.unsure).join(' '))}</p>` : ''}<div class="act"><a class="pill" href="${esc(q.source)}" target="_blank" rel="noopener">P99 wiki</a><button class="pill" data-all>All quests</button></div>${say ? '<p class="fine">Copy takes the line with /say in front. To paste it in the game, first choose a key for Paste from clipboard in its key settings.</p>' : ''}<div class="quest">${q.parts.map((x) => `<h3>${esc(x.title)}</h3><ol>${x.steps.map(step).join('')}</ol>`).join('')}</div><nav class="walk"><button data-d="-1">‹ Back</button><span></span><button data-d="1">Next ›</button><button data-shut aria-label="Close">×</button></nav>`, 'quest:' + id);
    p.querySelector('[data-shut]').onclick = () => this.ui.hide(); p.querySelector('[data-all]').onclick = () => this.book(); p.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => this.at(q, +b.dataset.n, +(b.dataset.at || 0)); }); p.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => this.at(q, this.n + +b.dataset.d); }); p.querySelectorAll('[data-say]').forEach((b) => { b.onclick = () => this.copy(b); });
    this.at(q, n, 0, fly); }
  /** this step is the one: lit in the card, and flown to */
  at(q, n, j = 0, fly = true) { n = Math.max(0, Math.min(q.steps.length, n)); this.n = n; const p = document.querySelector('#panel'); p.querySelectorAll('[data-step]').forEach((l) => l.classList.toggle('on', +l.dataset.step === n)); const [back, next] = p.querySelectorAll('[data-d]'); back.disabled = n < 2; next.disabled = n >= q.steps.length; next.textContent = n ? 'Next ›' : 'First step ›'; p.querySelector('.walk span').textContent = n ? `${n} of ${q.steps.length}` : `${q.steps.length} steps`;
    const l = p.querySelector('.on'); if (l) { const h = innerWidth > 820 ? 60 : 8; p.scrollTo({ top: p.scrollTop + l.getBoundingClientRect().top - p.getBoundingClientRect().top - h, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    this.here = `quest/${q.id}${n ? '/' + n : ''}`; location.hash = this.here; if (n && fly) this.fly(q.steps[n - 1].at[j]); }
  /** to the figure where there is one, else to the loc, else to the zone; and the card stays */
  fly([who, zone, loc]) { const a = this.app; clearTimeout(this.later); if (who && !a.mobs.ready) { /* the page has only just opened */ const at = this.here, card = this.ui.card; this.later = setTimeout(() => { if (this.ui.card === card && at === this.here) this.fly([who, zone, loc]); }, 400); return; } const e = this.figure(who, zone); this.keep = true; try { a.labels.mark(); if (e) a.mobs.go(e); else { a.mobs.goal = null; a.goLoc({ name: who, zone, loc }); } } finally { this.keep = false; } location.hash = this.here; /* the flight writes an address of its own */ }
  async copy(b) { const t = '/say ' + b.dataset.say, s = b.querySelector('span'); let ok = true; try { await navigator.clipboard.writeText(t); } catch { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); ok = document.execCommand('copy'); x.remove(); } s.textContent = ok ? 'Copied' : 'Not copied'; clearTimeout(b.t); b.t = setTimeout(() => { s.textContent = 'Copy'; }, 1600); }
}
