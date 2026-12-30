// does the note show on a phone after pinching out in a room, watched over the four seconds it is meant to stay
const fs = await import('node:fs');
const { ev, send, go, pinch } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await go('venril-sathir');
for (let n = 0; n < 2; n++) { await pinch(195, 260, 300, 60); await sleep(250); }
console.log(JSON.stringify(await ev(`[...document.querySelectorAll('body *')].filter(e=>e.childElementCount===0&&e.textContent.includes('Close the card')).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e); return {tag:e.tagName,id:e.id||e.parentElement.id,display:s.display,w:Math.round(r.width),top:Math.round(r.top),text:e.textContent.trim()}})`)));
fs.writeFileSync(new URL('./pics/note.jpg', import.meta.url), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).result.data, 'base64'));
process.exit(0);
