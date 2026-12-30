import json,sys
for line in open(sys.argv[1],encoding='utf-8'):
    name,rest=line.split(' ',1); j=rest[:rest.rfind('}')+1]
    try: r=json.loads(j)
    except Exception: print(name, rest[:300]); continue
    if 'error' in r: print(name, r); continue
    t=r['tries'].get('walk',0); u=r['up']
    w=u.get('walk',0)+u.get('walk45',0); jp=u.get('jump',0)+u.get('jump45',0)
    print(name,'walk',r['walk']['go'][:2],r['walk']['back'][:2],'inner up: walking',w,'jumping',jp,'slide',u.get('slide',0),'of starts',t,'mouth',sum(v for k,v in u.items() if 'mouth' in k),'drops',r['drops'])
    for x in r['upInner'][:2]: print('    ',x['mode'],x['up'],'from',x['from'],'yaw',x['yaw'])
    for s in r['stuck'][:4]: print('     STUCK',s)
