// Two looks: the original graphics of the game, and our own. What there is of the original lies in orig/, which git never holds; a zone that is not there keeps our look.
//   orig/s/index.json        the zones that exist there; orig/s/<zone>.bin the walls, in the format of world/s
//   orig/s/raw/<zone>.webp   the textures as they are in the client. The original look shows these and no others, on every step of Graphics: the user's choice (2026-12-30)
//   orig/s/fine/<zone>.webp  the same sheet, finer: made once, not used and not sent out
// On this computer it is asked for with ?orig in the address; on the site it is there when version.json says so (V.orig).
/** whose it all is: the notice under About, shown over the button too */
const rights = () => $('#rights').textContent;
const KEY = 'norrath-look', $ = (s) => document.querySelector(s);
export class Look {
  constructor(app) { this.app = app; this.I = {}; this.on = true; try { this.on = localStorage.getItem(KEY) !== 'ours'; } catch {} }
  /** what there is in the original look; nothing is shown of all this before there is something */
  async find(q) { if (!window.V?.orig && !q.has('orig')) return; try { const r = await fetch('./orig/s/index.json?v=' + (window.V?.orig || '')); if (!r.ok) throw new Error(r.status); this.I = await r.json(); if (!q.has('orig') && /^(127\.|localhost)/.test(location.hostname)) { /* on the computer it is made on there are more: show what the site shows, all of it only with ?orig */ const { zones } = await (await fetch('./data/original.json')).json(); this.I = Object.fromEntries(zones.map((z) => [z, this.I[z]])); } } catch (e) { console.warn('orig', e.message); }
    /* a passage that our look gives to the neighbour may lie in the zone itself in the original (the tunnel to the Estate of Unrest): who walks there must be held by it too */ const S = this.app.structs?.I; if (S) for (const z in this.I) { const a = S[z], b = this.I[z]; if (a && b?.min) for (const k of [0, 2]) { a.min[k] = Math.min(a.min[k], b.min[k]); a.max[k] = Math.max(a.max[k], b.max[k]); } } }
  get any() { return Object.keys(this.I).length > 0; }
  /** which sheet of textures a zone is drawn with: that of the game, or null for our own look */
  of(z) { return this.on && this.I[z] ? 'raw' : null; }
  /** after the button has been pressed: every zone that now looks different is put up anew, and the old one stays until the new one is there */
  apply() { for (const z in this.I) { this.app.structs?.swap(z); this.app.mobs?.swap(z); } }
  set(on) { this.on = on; try { localStorage.setItem(KEY, on ? 'original' : 'ours'); } catch {} this.apply(); }
  /** the button beside Graphics, and the notice of whose it is over it */
  ui() { if (!this.any) return; const box = document.createElement('span'); box.id = 'look'; box.innerHTML = '<button id="b-look" aria-describedby="looktip">Original</button><div id="looktip" class="tip" role="tooltip" hidden></div>'; $('#gfx').before(box); const b = box.firstChild, tip = box.lastChild; let t;
    const show = () => { b.setAttribute('aria-pressed', this.on); tip.innerHTML = `<b>${this.on ? 'Original graphics' : 'Our own look'}</b><span>${this.on ? 'The textures and models of the game as they are. Graphics changes only light, shadows, grass and sharpness.' : 'Drawn anew for this atlas. Press for the original graphics.'}</span><em>${rights()}</em>`; }, hide = (ms) => { clearTimeout(t); t = setTimeout(() => { tip.hidden = true; }, ms); }, open = () => { clearTimeout(t); tip.hidden = false; };
    b.onclick = () => { this.set(!this.on); show(); open(); if (matchMedia('(pointer: coarse)').matches) hide(6000); }; box.onpointerenter = (e) => { if (e.pointerType === 'mouse') open(); }; box.onpointerleave = (e) => { if (e.pointerType === 'mouse') hide(250); }; b.onfocus = () => { if (b.matches(':focus-visible')) open(); }; b.onblur = () => hide(0); show();
  }
}
