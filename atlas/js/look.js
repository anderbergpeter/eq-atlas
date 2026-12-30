// Two looks: the original graphics of the game, and our own. What there is of the original lies in orig/, which git never holds; a zone that is not there keeps our look.
//   orig/s/index.json        the zones that exist there; orig/s/<zone>.bin the walls, in the format of world/s
//   orig/s/raw/<zone>.webp   the textures as they are in the client, for the lowest step of Graphics
//   orig/s/fine/<zone>.webp  the same sheet, finer, for all steps above it
// On this computer it is asked for with ?orig in the address; on the site it is there when version.json says so (V.orig).
const RIGHTS = 'EverQuest and its original models and textures are © Daybreak Game Company LLC. All rights reserved. EQ Atlas is an unofficial fan project, not affiliated with or endorsed by Daybreak or Project 1999.';
const KEY = 'norrath-look', $ = (s) => document.querySelector(s);
export class Look {
  constructor(app) { this.app = app; this.I = {}; this.on = true; try { this.on = localStorage.getItem(KEY) !== 'ours'; } catch {} }
  /** what there is in the original look; nothing is shown of all this before there is something */
  async find(q) { if (!window.V?.orig && !q.has('orig')) return; try { const r = await fetch('./orig/s/index.json?v=' + (window.V?.orig || '')); if (!r.ok) throw new Error(r.status); this.I = await r.json(); } catch (e) { console.warn('orig', e.message); } }
  get any() { return Object.keys(this.I).length > 0; }
  /** which sheet of textures a zone is drawn with: raw or fine from the game, or null for our own look */
  of(z) { return this.on && this.I[z] ? this.app.level > -1 ? 'fine' : 'raw' : null; }
  /** after the button or the slider has been moved: every zone that now looks different is put up anew, and the old one stays until the new one is there */
  apply() { for (const z in this.I) { this.app.structs?.swap(z); this.app.mobs?.swap(z); } }
  set(on) { this.on = on; try { localStorage.setItem(KEY, on ? 'original' : 'ours'); } catch {} this.apply(); }
  /** the button beside Graphics, and the notice of whose it is: over the button and under About */
  ui() { if (!this.any) return; const box = document.createElement('span'); box.id = 'look'; box.innerHTML = '<button id="b-look" aria-describedby="looktip">Original</button><div id="looktip" class="tip" role="tooltip" hidden></div>'; $('#gfx').before(box); const b = box.firstChild, tip = box.lastChild; let t;
    const show = () => { b.setAttribute('aria-pressed', this.on); tip.innerHTML = `<b>${this.on ? 'Original graphics' : 'Our own look'}</b><span>${this.on ? 'The game as it was. Graphics makes the same textures finer.' : 'Drawn anew for this atlas. Press for the original graphics.'}</span><em>${RIGHTS}</em>`; }, hide = (ms) => { clearTimeout(t); t = setTimeout(() => { tip.hidden = true; }, ms); }, open = () => { clearTimeout(t); tip.hidden = false; };
    b.onclick = () => { this.set(!this.on); show(); open(); if (matchMedia('(pointer: coarse)').matches) hide(6000); }; box.onpointerenter = (e) => { if (e.pointerType === 'mouse') open(); }; box.onpointerleave = (e) => { if (e.pointerType === 'mouse') hide(250); }; b.onfocus = () => { if (b.matches(':focus-visible')) open(); }; b.onblur = () => hide(0); show();
    const p = document.createElement('p'); p.className = 'fine'; p.textContent = RIGHTS; $('#about > div').append(p); }
}
