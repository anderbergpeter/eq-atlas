// Gives the program, the world data and the textures a stamp each, made from what is in them, and writes it into index.html and version.json.
// Run before publishing: node tools/stamp.mjs
// With "next" the version shown under About goes up one small step (0.1, 0.1.1, 0.1.2 ...): once for every time the page is published
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const ROOT = path.join(import.meta.dirname, '..'), walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap((e) => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const hash = (...dirs) => { const h = crypto.createHash('sha1'); for (const f of dirs.flatMap(walk)) { h.update(f); const b = fs.readFileSync(path.join(ROOT, f)); h.update(/\.(js|css|json)$/.test(f) ? b.toString().replace(/\r/g, '') : b); } return h.digest('hex').slice(0, 10); };
const V = { js: hash('js', 'css', 'named'), data: hash('open', 'data'), tex: hash('tex') }, v = '?v=' + V.js;
const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')), up = (a) => { const p = a.split('.').map(Number); while (p.length < 3) p.push(0); p[2]++; return p.join('.'); }; V.version = process.argv[2] === 'next' ? up(old.version || '0.1') : old.version || '0.1';
const imports = { three: '../vendor/three/build/three.module.js' }; for (const f of walk('js')) if (!/tileworker|main/.test(f)) imports['./' + f] = './' + f + v; for (const f of ['figures', 'idle', 'facts']) imports[`./named/${f}.js`] = `./named/${f}.js${v}`;
let s = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); s = s.replace(/(<!-- stamp[^>]*-->)[\s\S]*?(<!-- \/stamp -->)/, `$1\n<script type="importmap">${JSON.stringify({ imports })}</script>\n<script>window.V = ${JSON.stringify(V)};</script>\n$2`).replace(/\.\/js\/main\.js(\?v=\w+)?"/, `./js/main.js${v}"`).replace(/\.\/css\/atlas\.css(\?v=\w+)?"/, `./css/atlas.css${v}"`);
s = s.replace(/(<span id="ver">)[^<]*/, '$1v' + V.version); fs.writeFileSync(path.join(ROOT, 'index.html'), s); fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify(V)); console.log(JSON.stringify(V));
