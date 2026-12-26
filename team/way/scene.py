# python scene.py <roadpc|roadph|standpc|standph> width height samples
import sys
kind,Wd,Hd,sm=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
src=open('/home/user/9opamine.github.io/team/tools/things.py',encoding='utf8').read().split('\n')
end=next(i for i,l in enumerate(src) if l.startswith("def seam"))
sys.argv=['x','way','100',sm]
exec('\n'.join(src[:end]))
from bpy_extras.object_utils import world_to_camera_view as w2c
import json
S.render.resolution_x=Wd;S.render.resolution_y=Hd;S.render.film_transparent=False;S.render.threads=2
FL=mat('fl',(.0012,.0014,.002),0,.3,.25);RIB=mat('rib',(.17,.185,.23),.15,.42);GLOW=mat('glow',(.01,.12,1),0,.25,.4,0,(.02,.16,1),1.5);RING=mat('ring',(1,1,1),0,.3,0,0,(.85,.93,1),5);EDGE=mat('edge',(.3,.6,1),0,.3,0,0,(.2,.5,1),5)
def light(l,s,e,c,tgt=(0,0,0),sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.color=c;d.size=s;d.shape='RECTANGLE';d.size_y=sy or s;o=bpy.data.objects.new('a',d);o.location=l;o.rotation_euler=(Vector(tgt)-Vector(l)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);return o
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.03,.05,.12,1);W.node_tree.nodes['Background'].inputs[1].default_value=.12
marks=[]
def cat(P,n=40):
    o=[]
    for i in range(len(P)-1):
        a=P[max(0,i-1)];b=P[i];c=P[i+1];d=P[min(len(P)-1,i+2)]
        for k in range(n):
            t=k/n;o.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o+[P[-1]]
def flow(P,k,n=60):
    o=[]
    for a,b in zip(P,P[1:]):
        for i in range(n):
            t=i/n;h1=2*t**3-3*t*t+1;h2=t**3-2*t*t+t;h3=-2*t**3+3*t*t;h4=t**3-t*t
            o.append((h1*a[0]+h3*b[0],h1*a[1]+h2*-k+h3*b[1]+h4*-k))
    return o+[P[-1]]
def ribbon(P,w,z,h,m,bev=.03):
    vs=[];n=len(P)
    for i,(x,y) in enumerate(P):
        a=P[max(0,i-1)];b=P[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=-dy/l*w/2,dx/l*w/2
        vs+=[(x+nx,y+ny,z),(x-nx,y-ny,z),(x-nx,y-ny,z+h),(x+nx,y+ny,z+h)]
    fs=[]
    for i in range(n-1):
        for k in range(4):fs.append((i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k))
    fs+=[(3,2,1,0),((n-1)*4,(n-1)*4+1,(n-1)*4+2,(n-1)*4+3)]
    me=bpy.data.meshes.new('r');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    return fin(o,m,bev,4)
def stop(x,y,st):
    r,h={2:(.62,.24),1:(.86,.42),0:(.62,.24)}[st]
    if st==2:cyl((x,y,h/2),r,h,BLU,.05);tor((x,y,.03),r+.03,.018,EDGE)
    elif st==1:cyl((x,y,h/2),r,h,BLK,.05);cyl((x,y,h),r*.8,.03,GLOW,.01);tor((x,y,h),r*.9,.028,RING)
    else:cyl((x,y,h/2),r,h,RIB,.05)
    marks.append((x,y,h+.02,r,st))
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,0));FLO=fin(bpy.context.object,FL,0,1,False)
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
if kind.startswith('road'):
    if kind=='roadpc':P=[(-3.9,3.6),(-.6,3.0),(2.6,1.9),(-1.5,-.1),(2.5,-2.2),(-2.1,-4.2)];P=[(-3.0,4.0),(2.4,2.35),(-2.4,.3),(2.6,-1.75),(-2.2,-3.9)];el=1.2;dist=23.5;lens=66;tgt=(0,.0,0)
    else:P=[(-1.25,4.6),(1.35,2.9),(-1.1,.5),(1.35,-1.9),(-1.2,-4.0)];el=1.25;dist=26;lens=60;tgt=(0,.1,0)
    k=4.2 if kind=='roadpc' else 4.6
    Q=[(-P[0][0]*.7,P[0][1]+2.6)]+P+[(-P[-1][0]*1.0,P[-1][1]-2.6)];line=flow(Q,k);ribbon(line,.5,0,.09,RIB)
    ribbon(line[:181],.2,.08,.05,GLOW,.015)
    for i,p in enumerate(P):stop(*p,2 if i<2 else 1 if i==2 else 0)
    cx,cy=P[2];light((cx,cy,3.2),1.4,70,(.2,.45,1),(cx,cy,0))
    L=[light((-6,5,7),6,900,(.75,.86,1),(0,0,0)),light((7,3,4),3,800,(.1,.34,1),(0,0,0),7),light((0,-9,6),5,260,(.8,.88,1))]
    for q in S.objects:
        if q.type=='LIGHT':q.visible_glossy=False
    d=Vector((0,-1,el)).normalized()
else:
    X=[-4.4,-2.2,0,2.2,4.4] if kind=='standpc' else [-1.62,0,1.62];hs=[.8,1.15,1.7,1.0,.6] if kind=='standpc' else [.9,1.7,.7];w=1.98 if kind=='standpc' else 1.48;cur=2 if kind=='standpc' else 1
    for i,(x,h) in enumerate(zip(X,hs)):
        box((x,0,h/2),(w,1.7,h),BLK if i<=cur else SAT,.07)
        if i<cur:box((x,-.8505,h-.16),(w*.5,.01,.03),EDGE,.004)
        if i==cur:box((x,-.8505,h-.16),(w*.72,.012,.045),RING,.004);light((x,-.2,h+3.6),1.2,95,(.25,.5,1),(x,0,h))
        marks.append((x,-.15,h,w/2,2 if i<cur else 1 if i==cur else 0))
    light((-5,-4,6),4,620,(.85,.92,1));light((7,-1,2.5),1.4,560,(.1,.34,1),(0,0,.6),5);light((0,6,3),7,900,(.05,.2,1),(0,0,1),3)
    el=.34;dist=24;lens=66 if kind=='standpc' else 74;tgt=(0,0,1.75 if kind=='standpc' else 1.5);d=Vector((0,-1,el)).normalized()
c.lens=lens;c.sensor_width=36;c.sensor_fit='HORIZONTAL' if kind.endswith('pc') else 'VERTICAL'
co.location=Vector(tgt)+d*dist;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update()
out=[]
for x,y,z,r,st in marks:
    a=w2c(S,co,Vector((x,y,z)));b=w2c(S,co,Vector((x+r,y,z)));out.append([round(a.x,4),round(1-a.y,4),round(b.x-a.x,4),st])
json.dump(out,open(f'{kind}.json','w'));S.render.filepath=f'/tmp/claude-0/s/790720437774/scratchpad/dec26/way/{kind}.png';bpy.ops.render.render(write_still=True);print('ok',kind,out)
