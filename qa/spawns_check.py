# the spawn layer against the zone maps' bounds and against the atlas's own named
import json, math, os, re, collections
S = json.load(open('atlas/data/spawns.json', encoding='utf-8')); N = json.load(open('atlas/named/named.json', encoding='utf-8'))
W = json.load(open('atlas/open/world.json'))['zones']
named = next(v for v in N.values() if isinstance(v, list)) if isinstance(N, dict) else N
plain = lambda t: re.sub(r'[^a-z]', '', t.lower().replace('`s', '').replace("'s", ''))
tot = collections.Counter(); out = []; far = []
for z, l in S.items():
    for e in l: tot[e[4]] += 1
    p = 'atlas/data/maps/%s.json' % z
    if z not in W: out.append((z, 'zone not in the world', len(l))); continue
    if not os.path.exists(p): continue
    b = json.load(open(p, encoding='utf-8'))['bounds']; bad = [e for e in l if not (b[0]-150 <= e[1] <= b[3]+150 and b[1]-150 <= e[2] <= b[4]+150)]
    if bad: out.append((z, len(bad), 'of', len(l), 'outside the map, e.g.', bad[0][:4], 'map x %d..%d z %d..%d' % (b[0], b[3], b[1], b[4])))
    for n in named:
        if n.get('zone') != z or not n.get('loc'): continue
        hit = [e for e in l if plain(e[0]) == plain(n['name'])]
        if hit:
            locs = n['loc'] if isinstance(n['loc'][0], list) else [n['loc']]; d = min(math.hypot(e[1] + l[1], e[2] + l[0]) for e in hit for l in locs)
            tot['matched'] += 1
            if d > 150: far.append((z, n['name'], round(d)))
print('zones', len(S), 'entries: named %d, bosses %d, ground %d' % (tot[0], tot[1], tot[2]))
print('outside their zone:', len(out)); [print('  ', *o) for o in out[:15]]
far.sort(key=lambda f: -f[2]); print('also an atlas named:', tot['matched'], ' more than 150 apart:', len(far)); print('  ', far[:14])
