// picture from many places at canal height and count the white of nothing
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => (await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;
const Y = Number(process.env.Y || 91), pts = JSON.parse(process.env.PTS), out = [];
const t0 = Date.now(); fs.mkdirSync('qa/pics/ws', { recursive: true });
for (const [x, z] of pts) for (let k = 0; k < 8; k++) {
  if (Date.now() - t0 > 108000) break;
  const yaw = k * Math.PI / 4, to = [x - Math.sin(yaw) * 60, z - Math.cos(yaw) * 60];
  const ok = await ev(`(async()=>{ const o=atlas.W.zones.cabeast.off; await Q.cam([${x}+o[0],${Y},${z}+o[1]],[${to[0]}+o[0],${Y},${to[1]}+o[1]],350); return 1 })()`);
  const s = (await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).result.data;
  const white = await ev(`(async()=>{ const b=await (await fetch('data:image/jpeg;base64,${s}')).blob(); const im=await createImageBitmap(b); const c=new OffscreenCanvas(160,90), g=c.getContext('2d'); g.drawImage(im,0,0,160,90); const d=g.getImageData(0,0,160,90).data; let n=0; for(let i=0;i<d.length;i+=4) if(d[i]>232&&d[i+1]>232&&d[i+2]>232) n++; return Math.round(n/144) })()`);
  const name = `${x}_${z}_${k}`; if (white >= 6) fs.writeFileSync(`qa/pics/ws/${name}.jpg`, Buffer.from(s, 'base64')); out.push([name, white]);
}
console.log(out.length, JSON.stringify(out.filter((o) => o[1] >= 6).sort((a, b) => b[1] - a[1]).slice(0, 16)));
ws.close(); process.exit(0);
