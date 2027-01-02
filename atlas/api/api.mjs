// The small program behind /api/: takes in feedback and the measurement of visits. The files of the map never pass through it (wrangler.jsonc: only /api/* runs it first),
// and when it is down or its daily allowance is used up the map goes on as before.
//   POST /api/visit     what happened in a visit, a few lines at a time     -> Workers Analytics Engine (kept for three months)
//   POST /api/feedback  the text of the Feedback button, with place and view -> the Keeper below
//   GET  /api/numbers   the figures, for the owner only (password)
// Never stored: addresses (IP), the browser's own description of itself, names, e-mail, what is typed in the search box, cookies.
import { DurableObject } from 'cloudflare:workers';
import page from './numbers.mjs';
const no = (s, t = null) => new Response(t, { status: s, headers: { 'cache-control': 'no-store' } }), ok = () => no(204);
const KIND = new Set(['start', 'ready', 'zone', 'quest', 'shop', 'error', 'lost', 'nogl', 'beat', 'hide', 'show', 'end', 'from', 'gear', 'levels', 'craft', 'live', 'tip']), TIP = new Set(['shown', 'live', 'gear', 'close']) /* the line that tells of Live and Gear */, LIVE = new Set(['open', 'file', 'again', 'loc', 'way', 'there', 'small']) /* how far somebody gets with Live. Nothing out of the log comes here, and nothing but these words gets in */, HOW = new Set(['walk', 'fly', 'search', 'map', '']);
const id = (v) => typeof v === 'string' && /^[a-z0-9-]{1,64}$/.test(v) ? v : '', num = (v, max) => Number.isFinite(+v) ? Math.max(0, Math.min(max, +v)) : 0;
/** what is told of a fault, and only of one: words out of these lists, and nothing else gets in */
const BROWSER = new Set(['Chrome', 'Edge', 'Firefox', 'Safari', 'Opera', 'Samsung', 'app', 'other']), SYSTEM = new Set(['Windows', 'Mac', 'iOS', 'Android', 'Linux', 'ChromeOS', 'other']), INSIDE = new Set(['Discord', 'Facebook', 'Reddit', 'Instagram', 'TikTok', 'Twitter', 'Snapchat', 'other app']), DID = new Set(['loading', 'still', 'flying', 'walking']), BAD = new Set(['error', 'lost', 'nogl']);
/** where somebody came from, one of these and never an address */
const FROM = new Set(['reddit', 'discord', 'youtube', 'facebook', 'p99wiki', 'p99forum', 'google', 'search', 'twitch', 'twitter', 'instagram', 'tiktok', 'github', 'own', 'unknown', 'other']);
const of = (l, v) => l.has(v) ? v : '', file = (v) => typeof v === 'string' && /^[\w.-]{1,60}\.js(:\d{1,6})?$/.test(v) ? v : '', stack = (v) => String(v || '').slice(0, 600).split(' < ').filter((l) => /^(elsewhere|([\w.$<>]{1,60} )?[\w.-]{1,60}\.js(:\d{1,6}){1,2})$/.test(l)).slice(0, 5).join(' < '), card = (v) => String(v || '').replace(/https?:\S+|\S+@\S+/g, '').replace(/[^\w ()/.,+-]/g, ' ').slice(0, 90).trim();
/** the text of a fault in our own program: no addresses, no numbers that could be somebody's */
const fault = (v) => String(v || '').replace(/https?:\/\/\S*\/([\w.-]+\.js)\S*?(:\d+)?(:\d+)?(?=\s|$)/g, '$1$2').replace(/https?:\/\/\S+|\S+@\S+/g, '').replace(/[^\x20-\x7e]/g, ' ').slice(0, 160).trim();
/** a fault in this program, kept beside the figures: where and what, and nothing about who called. Cloudflare's own logs stay off, since they can hold addresses */
function note(env, where, e, after = '') { try { env.VISITS.writeDataPoint({ indexes: ['server ' + crypto.randomUUID().slice(0, 8)], blobs: ['server', '', '', '', '', '', fault(String(e?.message || e).replace(/\b\d{1,3}(\.\d{1,3}){3}\b|\b[0-9a-f]{0,4}(:[0-9a-f]{0,4}){3,}\b/gi, '')) + after, where, ''], doubles: [1] }); } catch {} }
/** asks the Keeper, and asks again when it cannot be reached: just after it was made, or while a new version goes out, it may be away for a moment. A new handle each time, since a fault can break the old one.
 *  Everything asked here may be asked twice: the same text is only kept once a day */
async function ask(env, where, f) { for (let i = 0; ; i++) try { const r = await f(env.KEEPER.get(env.KEEPER.idFromName('one'))); if (i) note(env, where, ask.last, ` (went well at try ${i + 1})`); return r; } catch (e) { ask.last = e; if (i > 3 || e?.overloaded) throw e; await new Promise((k) => setTimeout(k, 120 * 2 ** i * (1 + Math.random()))); } }
let salt = null; // today's, held in memory between calls
async function who(req, env) { const day = new Date().toISOString().slice(0, 10); if (salt?.day !== day) salt = { day, v: await ask(env, 'salt', (k) => k.salt(day)) }; const b = new TextEncoder().encode(`${salt.v}|${req.headers.get('cf-connecting-ip') || ''}|${req.headers.get('user-agent') || ''}`), h = new Uint8Array(await crypto.subtle.digest('SHA-256', b)); return [...h.slice(0, 8)].map((c) => c.toString(16).padStart(2, '0')).join(''); }
/** only from our own page */
const ours = (req) => { const o = req.headers.get('origin'); return !!o && o === new URL(req.url).origin; };
async function body(req, most) { if (+(req.headers.get('content-length') || 0) > most) return null; const t = await req.text(); if (t.length > most) return null; try { const o = JSON.parse(t); return o && typeof o === 'object' ? o : null; } catch { return null; } }

/** blobs 10 to 17 of a fault: browser, system, app, file and line, first steps, zone, what one did, graphics card (only when the graphics went or did not start) */
const more = (on, x, k) => { const o = Array.isArray(on) ? on : [], y = x && typeof x === 'object' ? x : {}; return [of(BROWSER, o[0]), of(SYSTEM, o[1]), of(INSIDE, o[2]), file(y.file), stack(y.stack), id(y.zone), of(DID, y.did), k === 'error' ? '' : card(y.card)]; };
async function visit(req, env) { const q = await body(req, 8000); if (!q || !id(q.id) || q.id.length < 16 || !Array.isArray(q.e)) return no(400);
  const own = await who(req, env).catch((e) => { note(env, 'visit', e); return ''; }) /* the visit counts all the same, only not as a different visitor */, land = /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : '', kit = q.kit === 'phone' ? 'phone' : 'computer', light = /^[A-Za-z ]{1,12}$/.test(q.light) ? q.light : '', v = /^\d+\.\d+\.\d+$/.test(q.v) ? q.v : '', test = q.test ? 'test' : '';
  for (const e of q.e.slice(0, 40)) { if (!Array.isArray(e) || !KIND.has(e[0]) || e[0] === 'live' && !LIVE.has(e[1]) || e[0] === 'tip' && !TIP.has(e[1])) continue; const [k, name, how, n] = e;
    env.VISITS.writeDataPoint({ indexes: [`${q.id.slice(0, 36).padEnd(36)} ${crypto.randomUUID().slice(0, 8)}`] /* a key of its own for each: several with the same key in one call are thinned out by the store, and a fault went missing */, blobs: [k, own, land, kit, light, v, BAD.has(k) ? fault(name) : k === 'from' || k === 'gear' ? of(FROM, name) || 'other' : id(name), HOW.has(how) ? how : '', test, ...(BAD.has(k) ? more(q.on, e[4], k) : [])], doubles: [num(n, 86400), BAD.has(k) ? num(e[4]?.t, 86400) : 0] }); }
  return ok(); }

async function feedback(req, env) { const q = await body(req, 6000); if (!q) return no(400); if (q.site || num(q.took, 1e6) < 2) return ok(); /* a field that people do not see is filled in, or it was written in under two seconds: a robot. It is told that all went well */
  const text = String(q.text || '').trim().slice(0, 1500); if (text.length < 3) return no(400); let view = ''; try { const u = new URL(q.view); if (u.origin === new URL(req.url).origin) view = u.href.slice(0, 300); } catch {}
  const m = { own: await who(req, env), text, place: String(q.place || '').slice(0, 120), view, light: String(q.light || '').slice(0, 20), foot: q.foot ? 1 : 0, v: /^\d+\.\d+\.\d+$/.test(q.v) ? q.v : '', test: q.test ? 1 : 0 }; return await ask(env, 'feedback', (k) => k.say(m)) ? ok() : no(429); }

/** whoever has given the password once is known in that browser for a year: a note with an end date, signed with the password, so that a new password makes all of them void. Only the owner ever gets one, and it is sent to this page alone */
const YEAR = 365 * 86400, KEY = 'numbers', hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function seal(env, end) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.NUMBERS_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('numbers ' + end))); }
async function known(req, env) { if (!env.NUMBERS_PASSWORD) return false; const m = /(?:^|;\s*)numbers=(\d{10})\.([0-9a-f]{64})(?:;|$)/.exec(req.headers.get('cookie') || ''); if (!m || +m[1] < Date.now() / 1000) return false; const s = await seal(env, m[1]); let d = 0; for (let i = 0; i < 64; i++) d |= s.charCodeAt(i) ^ m[2].charCodeAt(i); return d === 0; }
/** the owner's page: one password, compared in even time */
async function owner(req, env) { if (!env.NUMBERS_PASSWORD) return false; const m = /^Basic (.+)$/.exec(req.headers.get('authorization') || ''); if (!m) return false; let p = ''; try { p = atob(m[1]).replace(/^[^:]*:/, ''); } catch { return false; } const h = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), [a, b] = [await h(p), await h(env.NUMBERS_PASSWORD)]; let d = 0; for (let i = 0; i < 32; i++) d |= a[i] ^ b[i]; return d === 0; }
async function numbers(req, env) { if (await known(req, env)) return page(new URL(req.url), env, await ask(env, 'numbers', (k) => k.said())); const me = await who(req, env); if (!await ask(env, 'numbers', (k) => k.may(me))) return no(429, 'Too many tries. Wait an hour.'); if (!await owner(req, env)) { if (req.headers.has('authorization')) await ask(env, 'numbers', (k) => k.miss(me)); return new Response('Password needed', { status: 401, headers: { 'www-authenticate': 'Basic realm="EQ Atlas numbers"', 'cache-control': 'no-store' } }); } const w = await page(new URL(req.url), env, await ask(env, 'numbers', (k) => k.said())), r = new Response(w.body, w), end = Math.floor(Date.now() / 1000) + YEAR; r.headers.append('set-cookie', `${KEY}=${end}.${await seal(env, end)}; Path=/api/numbers; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`); return r; }

export default { async fetch(req, env) { const p = new URL(req.url).pathname; try {
  if (p === '/api/visit' && req.method === 'POST') return ours(req) ? await visit(req, env) : no(403);
  if (p === '/api/feedback' && req.method === 'POST') return ours(req) ? await feedback(req, env) : no(403);
  if (p === '/api/numbers' && req.method === 'GET') return await numbers(req, env);
  return p.startsWith('/api/') ? no(404) : env.ASSETS.fetch(req); } catch (e) { note(env, p.slice(5, 25), e); return no(503); } } };

/** One small room with a drawer: today's salt, the feedback, and how often somebody has written in the last hour */
export class Keeper extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.q = ctx.storage.sql; this.q.exec('CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, v TEXT); CREATE TABLE IF NOT EXISTS said (id INTEGER PRIMARY KEY, at INTEGER, text TEXT, place TEXT, view TEXT, light TEXT, foot INTEGER, v TEXT, test INTEGER); CREATE TABLE IF NOT EXISTS times (own TEXT, kind TEXT, at INTEGER)'); }
  /** a new one every day; the old one is deleted, and with it every way to tell yesterday's visitors from each other or from today's */
  async salt(day) { this.q.exec('DELETE FROM salt WHERE day <> ?', day); let r = this.q.exec('SELECT v FROM salt WHERE day = ?', day).toArray()[0]; if (!r) { const v = [...crypto.getRandomValues(new Uint8Array(32))].map((c) => c.toString(16).padStart(2, '0')).join(''); this.q.exec('INSERT INTO salt VALUES (?, ?)', day, v); r = { v }; } const t = Date.parse(day + 'T00:00:00Z') + 864e5; if (await this.ctx.storage.getAlarm() !== t) await this.ctx.storage.setAlarm(t); return r.v; }
  /** midnight (UTC): the salt goes even if nobody comes that day */
  async alarm() { this.q.exec('DELETE FROM salt WHERE day <> ?', new Date().toISOString().slice(0, 10)); this.q.exec('DELETE FROM times'); }
  _count(kind, own) { this.q.exec('DELETE FROM times WHERE at < ?', Date.now() - 36e5); return own ? this.q.exec('SELECT count(*) n FROM times WHERE kind = ? AND own = ?', kind, own).one().n : this.q.exec('SELECT count(*) n FROM times WHERE kind = ?', kind).one().n; }
  say(m) { if (this._count('say', m.own) >= 5 || this._count('say') >= 60) return false; if (this.q.exec('SELECT 1 FROM said WHERE text = ? AND at > ?', m.text, Date.now() - 864e5).toArray().length) return true; /* the same once more */ if (this.q.exec('SELECT count(*) n FROM said').one().n >= 5000) return false; this.q.exec('INSERT INTO times VALUES (?, ?, ?)', m.own, 'say', Date.now()); this.q.exec('INSERT INTO said (at, text, place, view, light, foot, v, test) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', Date.now(), m.text, m.place, m.view, m.light, m.foot, m.v, m.test); return true; }
  may(own) { return this._count('pass', own) < 10; }
  miss(own) { this.q.exec('INSERT INTO times VALUES (?, ?, ?)', own, 'pass', Date.now()); }
  said(n = 200) { return this.q.exec('SELECT * FROM said ORDER BY id DESC LIMIT ?', n).toArray(); }
}
