# Where the ordinary monsters of the game live and how strong they are, out of the database of EQMacEmu (https://github.com/SecretsOTheP/EQMacEmu, the game up to Planes of Power;
# only what belongs to Velious and before is taken). For levels.mjs:  python spawns.py <folder with the unpacked .sql> <spawns.json>
import re,sys,json,glob,collections
f=glob.glob(sys.argv[1]+'/alkabor*.sql')[0];s=open(f,encoding='latin1').read()
def table(t):
    c=re.search(r'CREATE TABLE `%s` \((.*?)\n\) ENGINE'%t,s,re.S).group(1);cols=re.findall(r'^\s+`(\w+)`',c,re.M);rows=[]
    for m in re.finditer(r'INSERT INTO `%s` (?:\([^)]*\) )?VALUES\s*'%t,s):
        i=m.end()
        while s[i]=='(':
            i+=1;r=[]
            while 1:
                if s[i]=="'":
                    j=i+1;b=[]
                    while s[j]!="'" or s[j+1]=="'":
                        if s[j]=='\\':b.append(s[j+1]);j+=2
                        elif s[j]=="'":b.append("'");j+=2
                        else:b.append(s[j]);j+=1
                    r.append(''.join(b));i=j+1
                else:
                    j=i
                    while s[j] not in ',)':j+=1
                    v=s[i:j];r.append(None if v=='NULL' else float(v) if '.' in v or 'e' in v else int(v));i=j
                if s[i]==',':i+=1;continue
                i+=1;break
            rows.append(dict(zip(cols,r)))
            while s[i] in ',\n\r ':i+=1
    return rows
ok=lambda r:(r['min_expansion']<=2) and (r['max_expansion'] in(-1,) or r['max_expansion']>=2)
N={r['id']:r for r in table('npc_types')};E=collections.defaultdict(list)
for r in table('spawnentry'):
    if ok(r) and r['npcID'] in N and r['chance']>0:E[r['spawngroupID']].append((r['chance'],N[r['npcID']]))
out=collections.defaultdict(list);sk=0
for r in table('spawn2'):
    if not ok(r) or not r['enabled'] or not E[r['spawngroupID']]:sk+=1;continue
    out[r['zone']].append([round(r['x']),round(r['y']),round(r['z']),1 if r['pathgrid'] else 0,r['respawntime'],[[c,n['name'].replace('_',' ').strip('# '),n['level'],n.get('maxlevel') or n['level'],n['class'],n['race'],n['hp'],n['npc_faction_id'],n['bodytype']] for c,n in E[r['spawngroupID']]]])
json.dump(out,open(sys.argv[2],'w'))
