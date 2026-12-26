# forms.py <1..6> width samples : other shapes of the same road, for the owner to choose from (a phone, dark)
import sys
N=int(sys.argv[1]);Wd=int(sys.argv[2]);sm=sys.argv[3];Hd=Wd*2
TS=open('/tmp/claude-0/s/790720437774/scratchpad/dec26/way3/tile.py').read()
sys.argv=['x','ph','dark','1',str(Wd),sm]
exec(TS[:TS.index("P=[((A if j%2")])
S.render.resolution_y=Hd;S.render.film_transparent=True;S.render.threads=2
w=.42;r=.56;REACH=3
def rib(L,w=w,h=.11,m=None):
    vs=[];n=len(L)
    for i,(x,y,z) in enumerate(L):
        a=L[max(0,i-1)];b=L[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=-dy/l*w/2,dx/l*w/2
        vs+=[(x+nx,y+ny,z),(x-nx,y-ny,z),(x-nx,y-ny,z+h),(x+nx,y+ny,z+h)]
    fs=[(i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k) for i in range(n-1) for k in range(4)]+[(3,2,1,0),(n*4-4,n*4-3,n*4-2,n*4-1)]
    me=bpy.data.meshes.new('r');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return fin(o,m or ROAD,.03,4)
def cr(P,n=40): # a smooth line through the points
    o=[]
    for i in range(len(P)-1):
        a=P[max(0,i-1)];b=P[i];c=P[i+1];d=P[min(len(P)-1,i+2)]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in range(3)))
    return o+[P[-1]]
fl=lambda P,k:[(x,y,0) for x,y in flow(P,k)]
ST=[];el=1.2
if N==1: # loops: the road goes over itself between the stops
    P=[(-1.3,4.9),(1.3,2.45),(-1.3,0),(1.3,-2.45),(-1.3,-4.9)];Q=[(1.3,7.35)]+P+[(1.3,-7.35)]
    for a,b in zip(Q,Q[1:]):
        dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);ux,uy=dx/l,dy/l;sg=1 if dx>0 else -1;pts=[]
        for q in range(121):
            t=q/120;u=l*(t+.27*math.sin(2*math.pi*t));v=sg*1.28*(1-math.cos(2*math.pi*t))/2;pts.append((a[0]+ux*u-uy*v,a[1]+uy*u+ux*v-sg*0,.42*math.exp(-((t-.69)/.12)**2)))
        rib(pts)
    ST=[(x,y,0) for x,y in P]
elif N==2: # three columns: left, middle, right, middle
    X=[-1.35,0,1.35,0];P=[(X[(i+1)%4],5.4-i*1.8) for i in range(-1,8)]
    rib(cr([(x,y,0) for x,y in P],40));ST=[(x,y,0) for x,y in P if abs(y)<5.5]
elif N==3: # the road parts in two, and one of the two is chosen
    rib(fl([(0,7),(0,4.7)],2));rib(fl([(0,4.7),(-1.25,2.3),(0,0)],2.6));rib(fl([(0,4.7),(1.25,2.3),(0,0)],2.6));rib(fl([(0,0),(-1.25,-2.4),(0,-4.8)],2.6));rib(fl([(0,0),(1.25,-2.4),(0,-4.8)],2.6));rib(fl([(0,-4.8),(0,-7)],2))
    ST=[(0,4.7,0),(-1.25,2.3,0),(1.25,2.3,0),(0,0,0),(-1.25,-2.4,0),(1.25,-2.4,0),(0,-4.8,0)]
elif N==4: # rings: a section is a ring, and what closes it stands in its middle
    RR=1.42
    for cy in(2.75,-2.75):
        rib([(RR*math.cos(t*math.pi/60),cy+RR*1.12*math.sin(t*math.pi/60),0) for t in range(121)]);ST+=[(RR*math.cos(a),cy+RR*1.12*math.sin(a),0) for a in [math.pi/2+math.pi*2/5*i for i in range(5)]]+[(0,cy,0,.68)]
    rib(fl([(0,6.9),(0,2.75+RR*1.12)],1));rib(fl([(0,2.75-RR*1.12+.24),(0,-2.75+RR*1.12)],1));rib(fl([(0,-2.75-RR*1.12+.24),(0,-6.9)],1))
elif N==5: # a snake: three in a row, then the turn and the row back
    ys=[5.7,3.8,1.9,0,-1.9,-3.8,-5.7];L=[];r=.5
    for i,y in enumerate(ys):
        d=1 if i%2 else -1;xe=.95;L+=[(-d*xe+d*2*xe*q/30,y,0) for q in range(30)];L+=[(d*xe+d*.95*math.sin(math.pi*q/30)*.95,y-1.9*(1-math.cos(math.pi*q/30))/2,0) for q in range(31)]
        if abs(y)<5.5:ST+=[(-d*1.3*0-d*1.12,y,0),(d*0.06*0,y,0),(d*1.12,y,0)]
    rib(L,.36);ST=ST;r=.44
elif N==6: # a tower: the road winds round it from below to the top
    RR=1.4;pitch=2.35;el=.42;L=[]
    for i in range(0,560):
        a=-math.pi*.5+i/100*2*math.pi*1.0;L.append((RR*math.cos(a),RR*math.sin(a),-7+i/100*pitch))
    rib(L,.56);cyl((0,0,0),.8,18,mat('tw',(.02,.028,.05),.2,.3,.4),.02)
    for t in range(0,6):
        for f in(-.32,.0,.32)[::1] if False else (-.13,.13):
            a=-math.pi/2+f*2*math.pi;ST.append((RR*math.cos(a),RR*math.sin(a),-7+(t+f)*pitch+.02))
    ST=sorted([s for s in ST if abs(s[2])<4.9],key=lambda s:s[2]);r=.47
for i,s in enumerate(ST):
    x,y,z=s[:3];q=s[3] if len(s)>3 else r;cyl((x,y,z+.16),q,.32,TOPD if (i in(0,1,3) if N==3 else i<{4:4,5:5,6:5,2:4}.get(N,3)) else TOPO,.06)
i=TS.index("def sun(");j=TS.index("def at(");t=TS[i:j];exec(t)
S.render.resolution_y=Wd*2;bpy.context.view_layer.update()
out=[]
for s in ST:
    v=w2c(S,co,Vector((s[0],s[1],s[2]+.32)));out.append([v.x,1-v.y,(s[3] if len(s)>3 else r)/WW])
json.dump(out,open(f'/tmp/claude-0/s/790720437774/scratchpad/dec26/way4/{N}.json','w'))
S.render.filepath=f'/tmp/claude-0/s/790720437774/scratchpad/dec26/way4/{N}.png';bpy.ops.render.render(write_still=True);print('ok',N)
