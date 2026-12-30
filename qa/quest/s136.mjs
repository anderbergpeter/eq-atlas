import { page } from './lib.mjs';
const P = await page(); await P.go();
for (const q of ['high pass', 'highpass', 'ak anon', 'akanon', 'high keep', 'east freeport']) {
  await P.ev(`(() => { const i = document.querySelector('#q'); i.focus(); i.value = ''; })()`); await P.send('Input.insertText', { text: q }); await P.sleep(700);
  console.log(q, '->', await P.ev(`[...document.querySelectorAll('#hits button')].slice(0, 3).map((b) => b.textContent.trim().slice(0, 45)).join(' | ') || 'nothing'`));
}
const n = await P.ev(`fetch('named/named.json').then((r) => r.json()).then((d) => { const l = d.named; return l.filter((e) => /^guard |togahn|seta bakindo|lion|shark/i.test(e.name)).map((e) => e.id + ' ' + e.zone); })`);
console.log(n.length, n.filter((x) => !/^guard-/.test(x)).join('; '), '| guards', n.filter((x) => /^guard-/.test(x)).slice(0, 80).join('; '));
P.done();
