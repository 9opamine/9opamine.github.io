# tile.py <pc|ph> <dark|light> <0 ahead|1 done> widthpx samples : one repeating piece of the road (two stops), seen by an orthographic camera
import sys
kind,theme,lit,Wd,sm=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
base=open('/tmp/claude-0/s/790720437774/scratchpad/dec26/way/scene.py',encoding='utf8').read()
KIND=kind;NOW=kind=='now';PC=kind in('pc','now');D=theme=='dark'
# the piece: X stops at +-A, height of the piece H (world, along the ground), width of the picture WW
A,H,WW=(2.35,4.7,7.6) if PC else (1.22,4.9,4.3)
el=1.2;import math
sy=math.sin(math.atan2(el,1))        # how much of the ground's length the camera sees
Hd=round(Wd*H*sy/WW)
if NOW:WW=2.5;Hd=round(Wd*.94)
sys.argv=['x','roadpc',str(Wd),str(Hd),sm]
i=base.index("bpy.ops.mesh.primitive_plane_add(size=80");exec(base[:i])
S.render.film_transparent=True;S.render.threads=2
S.view_settings.view_transform='Standard';S.view_settings.look='None'
def em(n,c,e):return mat(n,c,0,.3,0,0,c,e)
if D:ROAD=mat('r',(.035,.05,.085),.1,.38,.3);ROAD2=mat('r2',(.05,.075,.13),.1,.38,.3);TOPD=mat('td',(.012,.11,.95),0,.3,.4);TOPO=mat('to',(.045,.065,.11),.1,.36,.3);SIDE=mat('sd',(.02,.03,.06),.1,.4);GL=em('g',(.12,.32,1),1.1)
else:ROAD=mat('r',(.62,.65,.72),0,.42,.2);ROAD2=mat('r2',(.7,.75,.86),0,.4,.2);TOPD=mat('td',(.012,.13,1),0,.3,.4);TOPO=mat('to',(.72,.75,.81),0,.36,.2);SIDE=mat('sd',(.85,.87,.92),0,.4);GL=em('g',(.06,.26,1),.95)
W.node_tree.nodes['Background'].inputs[0].default_value=(.5,.62,1,1) if D else (1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.12 if D else .62
P=[((A if j%2 else -A),-j*H/2+H/4+H,0) for j in range(-1,8)];P=[p[:2] for p in P]
k=H*.92;line=flow(P,k)
if NOW:P=[]
w=.5 if PC else .42
if not NOW:ribbon(line,w,0,.11,ROAD2 if lit else ROAD)
if lit and not NOW:ribbon(line,w*.42,.1,.03,GL,.012)
r=.66 if PC else .56
for x,y in P:
    cyl((x,y,.16),r,.32,TOPD if lit else TOPO,.06);tor((x,y,.32),r*.8,.012,TOPD if lit else TOPO)
if NOW: # the stop of today: larger, black or white, with a ring of light round a lit floor
    B1=mat('b1',(.012,.014,.02) if D else (.93,.94,.97),.1,.3,.5);cyl((0,0,.2),1.0,.4,B1,.07);cyl((0,0,.4),.8,.03,TOPD,.01);tor((0,0,.405),.88,.03,em('rg',(1,1,1) if D else (.1,.34,1),1.0))
def sun(dirv,e,c,ang):
    d=bpy.data.lights.new('s','SUN');d.energy=e;d.color=c;d.angle=ang;o=bpy.data.objects.new('s',d);o.rotation_euler=(-Vector(dirv)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
# only suns: they light every piece alike, so the pieces meet without a seam
sun((-.7,.6,1),2.2 if D else 1.5,(.85,.92,1),.5);sun((.9,-.1,.35),1.6 if D else .5,(.2,.45,1) if D else (.9,.95,1),.3)
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=WW
d=Vector((0,-1,el)).normalized();co.location=d*40;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
S.render.resolution_x=Wd;S.render.resolution_y=Hd;bpy.context.view_layer.update()
def at(x,y,z=0):
    v=w2c(S,co,Vector((x,y,z)));return [round(v.x,5),round(1-v.y,5)]
Q=[p for p in line if -H*.8<p[1]<H*.8]
NOW or json.dump({'w':Wd,'h':Hd,'stops':[at(x,y,.32) for x,y in P if abs(y)<H/2],'r':round(r/WW,5),'line':[at(x,y,.1) for x,y in Q[::4]]},open(f'/tmp/claude-0/s/790720437774/scratchpad/dec26/way3/{KIND}.json','w'))
S.render.filepath=f'/tmp/claude-0/s/790720437774/scratchpad/dec26/way3/{KIND}-{theme}-{lit}.png';bpy.ops.render.render(write_still=True);print("ok",KIND,theme,lit,Wd,Hd)
