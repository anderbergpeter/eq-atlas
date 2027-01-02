// A file that grows, in Firefox. Chrome and Edge hand out a file that can be asked again and again (showOpenFilePicker). Firefox has no such thing, but the file somebody chooses in the ordinary way is read from the disk each time,
// with all that has come since, as long as the whole of it is read (tried in Firefox 162; a part of it, or its size, stays as it was when it was chosen). Other browsers stop at the first change, so this is for Firefox alone.
// It cannot be kept for the next visit: there one chooses it again. On the other hand Firefox also opens the hidden folder where Windows puts the files of a game under Program Files.
export const OLD = !window.showOpenFilePicker && /firefox/i.test(navigator.userAgent) && !matchMedia('(pointer: coarse)').matches;
const KEEP = 9e6; /* so much of the end is held on to: more than Live asks for the first time (TAIL in js/follow.js) */
/** asks for a file. Nothing, if nothing was chosen */
export const ask = (accept = '.txt,text/plain') => new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => ok(i.files[0] ? new Again(i.files[0]) : null); i.oncancel = () => ok(null); i.click(); });
/** the first file that was dropped on the page, as one that can be read while it grows. Chrome and Edge open nothing under Program Files or AppData when it is chosen in their window, but what is dropped they give: that is the way in to the
 *  hidden folder where Windows puts the files of a game under Program Files */
export const dropped = async (e) => { const i = [...e.dataTransfer?.items || []].find((x) => x.kind === 'file'), f = i?.getAsFile(); if (!f) return null; if (OLD) return new Again(f); const en = i.webkitGetAsEntry?.(), q = i.getAsFileSystemHandle?.(); let h = null; try { h = await q; } catch { /* then the older way */ } if (h?.kind === 'file') return h;
  const yes = async () => 'granted'; return en?.isFile ? { name: f.name, once: true, queryPermission: yes, requestPermission: yes, getFile: () => new Promise((a, b) => en.file(a, b)) } : null; };
/** a folder in the address bar of a folder window */
export const HIDDEN = '%LOCALAPPDATA%\\VirtualStore\\Program Files (x86)\\Sony\\EverQuest';
/** the same that Chrome gives, as far as Live and Gear use it: name, getFile(), and a yes to every question. `once`: not to be kept */
export class Again {
  constructor(f) { this.f = f; this.name = f.name; this.once = true; this.n = 0; this.at = f.lastModified; this.due = 0; }
  async queryPermission() { return 'granted'; } async requestPermission() { return 'granted'; }
  /** the whole is read, but only the end is held on to. What takes long is done seldom: a log of 120 MB takes a fifth of a second */
  async getFile() { if (this.got && performance.now() < this.due) return this.got; const t = performance.now(); let r = await this._read(this.n); if (r.n < this.n) r = await this._read(0); /* it was begun anew */ this.due = performance.now() + Math.min(5000, (performance.now() - t) * 10); this.n = r.n;
    const b = new Blob(r.l), last = this.got; if (!last || last.size !== r.n || b.size < 2e5 && await this._other(b, last.b, r.from, last.from)) this.at = Date.now(); const cut = (x) => Math.max(0, Math.min(x, r.n) - r.from); return this.got = { name: this.name, size: r.n, lastModified: last ? this.at : this.f.lastModified, b, from: r.from, slice: (a = 0, e = r.n) => b.slice(cut(a), cut(e)), arrayBuffer: () => b.arrayBuffer() }; }
  async _other(a, b, x, y) { return x !== y || a.size !== b.size || await a.text() !== await b.text(); }
  async _read(from) { const s = this.f.stream().getReader(), l = []; let n = 0, held = 0; for (;;) { const { done, value } = await s.read(); if (done) break; l.push(value); n += value.length; held += value.length; while (l.length > 1 && held - l[0].length >= KEEP && n - held + l[0].length <= (from || Infinity)) held -= l.shift().length; } return { l, n, from: n - held }; }
}
