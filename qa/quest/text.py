import json,glob,sys,re
for f in sys.argv[1:]:
    q=json.load(open(f,encoding='utf-8'))
    print('=====',q['name'],'| level',q['level'],'| start',q['start'],'| reward',q['rewards'])
    print(q['about'])
    if q.get('unsure'): print('UNSURE:',q['unsure'])
    n=0
    for p in q['parts']:
        print('--',p['title'])
        for s in p['steps']:
            n+=1
            at=' / '.join(f"{w or '-'}@{z}{(' '+','.join(map(str,l))) if l else ''}" for w,z,l in [(a+[None]*3)[:3] for a in s['at']])
            x=f"{n}. {'(opt) ' if s.get('optional') else ''}{s['do']}  [{at}]"
            if s.get('say'): x+=' say:'+' | '.join(s['say'])
            if s.get('give'): x+=' give:'+', '.join(s['give'])
            if s.get('get'): x+=' get:'+', '.join(s['get'])
            if s.get('note'): x+=' note:'+s['note']
            if s.get('unsure'): x+=' unsure:'+s['unsure']
            print(x)
