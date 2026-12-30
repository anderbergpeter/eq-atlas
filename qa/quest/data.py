import json,glob,collections
for f in sorted(glob.glob('atlas/data/quests/*.json')):
    q=json.load(open(f,encoding='utf-8')); S=[s for p in q['parts'] for s in p['steps']]; n=f.split('\\')[-1].split('/')[-1][:-5]
    got={}
    for i,s in enumerate(S,1):
        for x in s.get('get',[]): got.setdefault(x,i)
    have=collections.Counter()
    for i,s in enumerate(S,1):
        for x in s.get('give',[]):
            if x not in got: print(n,i,'given, never got:',x)
            elif got[x]>=i: print(n,i,'given before got (step %d):'%got[x],x)
        for a in s['at']:
            if len(a)>2 and a[2] and len(a[2])!=2: print(n,i,'odd loc',a)
    if S[0].get('at') and (q['start'][0]!=S[0]['at'][0][0]): print(n,'starts with',q['start'],'but step 1 is',S[0]['at'][0][:2], '| optional first:', S[0].get('optional',False))
