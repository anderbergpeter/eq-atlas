import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const P = 'kithicor-commons kithicor-highpass highpass-eastkarana innothule-sro feerrott-innothule nektulos-lavastorm kithicor-rivervale innothule-grobb feerrott-oggok qeytoqrg-qrg everfrost-halas'.split(' ');
const keys = [...P.flatMap((p) => { const [a, b] = p.split('-'); return [p, b + '-' + a]; }), 'feerrott-cazicthule', 'cazicthule-feerrott', 'lakerathe-southkarana', 'beholder-eastkarana'];
const have = keys.filter((k) => fs.existsSync(`qa/pics/cmp/${k}-game.png`) && fs.existsSync(`qa/pics/cmp/${k}-atlas.jpg`));
console.log('missing', keys.filter((k) => !have.includes(k)).join(' ') || 'none');
for (let i = 0; i * 6 < have.length; i++) try { execFileSync('node', ['../sheet2.mjs', `v18-${i}.jpg`, '2', '480', '300', ...have.slice(i * 6, i * 6 + 6).flatMap((k) => [`cmp/${k}-game.png`, `cmp/${k}-atlas.jpg`])], { cwd: 'qa/pics' }); } catch {}
console.log(have.length, 'pairs');
