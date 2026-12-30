import json
F=json.load(open('qa/velketor-faces.json'))
def floor_at(x,z,top):
    hits=[]
    for f in F:
        a,b,c=f[1:4],f[4:7],f[7:10]
        d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
        if abs(d)<1e-6: continue
        u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d; v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d
        if u<-0.001 or v<-0.001 or u+v>1.001: continue
        y=u*a[1]+v*b[1]+(1-u-v)*c[1]
        if y<=top: hits.append((round(y),f[0],'s' if f[10] else 'pass'))
    hits.sort(reverse=True); return hits[:3]
for z in [-190,-200,-210,-218,-226,-234,-242,-250]:
    print(z, floor_at(-138,z,-40))
