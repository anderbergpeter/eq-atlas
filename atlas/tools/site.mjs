// The site as it goes to a host other than GitHub: only what a visitor's browser asks for, never the tools, never anything that git does not hold (so never world/).
//   node atlas/tools/site.mjs build [https://new.address]      fills dist/ in the project folder; the address goes into the page's own links
//   node atlas/tools/site.mjs moved https://new.address        the pages on GitHub send everyone on to the new address, with place and view kept
//   node atlas/tools/site.mjs back                             and no longer
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.join(import.meta.dirname, '../..'), OUT = path.join(ROOT, 'dist'), OLD = 'https://anderbergpeter.github.io/eq-atlas', [, , job, to] = process.argv;
const site = to && new URL(to).href.replace(/\/$/, ''), PAGES = ['index.html', 'atlas/index.html', 'greater-faydark/index.html'], MARK = /<script data-moved>.*?<\/script>\r?\n?/s;
if (job === 'build') {
  // nothing goes out in which somebody may stand under the world: the receipt of the test has to fit these very files
  try { console.log(execFileSync(process.execPath, [path.join(ROOT, 'atlas/named/tools/stand.mjs'), '--check'], { encoding: 'utf8' }).trim()); } catch (e) { console.error(e.stdout || e.message); process.exit(1); }
  const files = execFileSync('git', ['ls-files', '-z', 'index.html', 'atlas', 'vendor', 'greater-faydark'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter((f) => f && !/^atlas\/(tools|named\/tools|world|api)\//.test(f) && !/\.(md|bat)$/i.test(f));
  fs.rmSync(OUT, { recursive: true, force: true }); let bytes = 0, big = 0, n = 0;
  for (const f of files) { const a = path.join(ROOT, f), b = path.join(OUT, f), s = fs.statSync(a).size; if (s > 25 * 1024 * 1024) throw new Error(f + ' is larger than the host takes (25 MiB)'); fs.mkdirSync(path.dirname(b), { recursive: true });
    if (f.endsWith('.html')) { let t = fs.readFileSync(a, 'utf8').replace(MARK, ''); if (site) t = t.replaceAll(OLD, site); fs.writeFileSync(b, t); } else try { fs.linkSync(a, b); } catch { fs.copyFileSync(a, b); } bytes += s; big = Math.max(big, s); n++; }
  // in the first minute after an upload the host can answer with the new page but the old program, under the new name. So js and css have no line here: they are asked for anew each time, which is a 304 when unchanged, and a reload puts such a mix right
  // the world is kept for ten minutes and then asked for anew, which costs nothing when it is unchanged. Not for good: the host puts the same line on its 404s, and in the first minute after an upload some of the new files answer 404. The pages and version.json are asked for anew each time
  fs.writeFileSync(path.join(OUT, '_headers'), ['open', 'tex', 'named/models'].map((d) => `/atlas/${d}/*\n  Cache-Control: public, max-age=600, stale-while-revalidate=604800\n`).join('') + '/vendor/*\n  Cache-Control: public, max-age=86400\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
  // the host itself sends the front page on, not the page's own script: so the atlas still sees which site a visitor came from
  fs.writeFileSync(path.join(OUT, '_redirects'), '/ /atlas/ 302\n');
  fs.writeFileSync(path.join(ROOT, 'wrangler.jsonc'), JSON.stringify({ name: 'eq-atlas', main: './atlas/api/api.mjs', compatibility_date: '2026-12-01', assets: { directory: './dist', binding: 'ASSETS', html_handling: 'auto-trailing-slash', run_worker_first: ['/api/*'] /* the map itself never goes through the program */ }, analytics_engine_datasets: [{ binding: 'VISITS', dataset: 'eq_atlas_visits' }], analytics: { binding: 'NUMBERS' }, durable_objects: { bindings: [{ name: 'KEEPER', class_name: 'Keeper' }] }, migrations: [{ tag: 'v1', new_sqlite_classes: ['Keeper'] }] }, null, 2) + '\n');
  if (n > 19990) throw new Error('more files than the host takes'); console.log(n, 'files', (bytes / 1e6).toFixed(0), 'MB, largest', (big / 1e6).toFixed(1), 'MB', site || '(address not set)');
} else if (job === 'moved' || job === 'back') {
  if (job === 'moved' && !site) throw new Error('to which address?');
  for (const f of PAGES) { const p = path.join(ROOT, f); let t = fs.readFileSync(p, 'utf8').replace(MARK, ''); if (job === 'moved') { const at = t.indexOf('<meta charset'); if (at < 0) throw new Error('no charset in ' + f); t = t.slice(0, at) + `<script data-moved>if (location.hostname === '${new URL(OLD).hostname}') location.replace('${site}' + location.pathname.replace(/^\\/eq-atlas/, '') + location.search + location.hash);</script>\n` + t.slice(at); } fs.writeFileSync(p, t); console.log(f, job); }
} else console.log('build, moved or back');
