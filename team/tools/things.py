# Objects for lessons and the profile, own renders in Blender (pip install bpy into its own environment).
# python things.py <work|talk|film|trip|sci|book|level|day|note> <pixels> <samples> [folder]
import bpy,sys,math
from math import radians as R
from mathutils import Vector
name=sys.argv[1];size=int(sys.argv[2]);smp=int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=smp;S.cycles.use_denoising=True
S.render.threads_mode='FIXED';S.render.threads=2
S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=size;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
def mat(n,c,m=0,r=.4,coat=0,tr=0,em=None,es=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];i=b.inputs
    i['Base Color'].default_value=(*c,1);i['Metallic'].default_value=m;i['Roughness'].default_value=r;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.12;i['Transmission Weight'].default_value=tr
    if em:i['Emission Color'].default_value=(*em,1);i['Emission Strength'].default_value=es
    return M
BLK=mat('blk',(.012,.013,.016),.0,.34,.35);SAT=mat('sat',(.03,.032,.038),.6,.32)
ALU=mat('alu',(.78,.8,.84),1,.24);DARK=mat('dal',(.16,.17,.2),1,.3);WHT=mat('wht',(.86,.87,.9),0,.42,.2)
BLU=mat('blu',(.012,.09,.95),.15,.3,.4);GLS=mat('gls',(.75,.87,1),0,.08,0,1);LIQ=mat('liq',(.01,.1,1),0,.12,0,.55);LIT=mat('lit',(.02,.2,1),0,.3,0,0,(.05,.3,1),3.2);RUB=mat('rub',(.006,.006,.008),0,.62)
def fin(o,m,bev=0,seg=5,smooth=True):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=R(40);b.harden_normals=False
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=True
    return o
def box(l,s,m,bev=.05,rot=(0,0,0),seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev,seg)
def cyl(l,r,d,m,bev=.02,rot=(0,0,0),v=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=l,rotation=rot,vertices=v);return fin(bpy.context.object,m,bev,4)
def sph(l,r,m,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=96,ring_count=48);o=bpy.context.object;o.scale=sc;return fin(o,m)
def tor(l,R1,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(location=l,rotation=rot,major_radius=R1,minor_radius=r,major_segments=128,minor_segments=24);return fin(bpy.context.object,m)
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=24;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    s.use_cyclic_u=cyc;c.use_fill_caps=True;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def lathe(prof,m,n=128):
    me=bpy.data.meshes.new('l');vs=[];fs=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof:vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1):
            a=i*k+j;b=((i+1)%n)*k+j;fs.append((a,b,b+1,a+1))
    me.from_pydata(vs,[],fs);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);return fin(o,m)
def seam(size,bev,slab,at,m):
    o=box((0,0,0),tuple(x+.03 for x in size),m,bev+.012,seg=12)
    bpy.ops.mesh.primitive_cube_add(size=1,location=at);k=bpy.context.object;k.scale=slab;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('x','BOOLEAN');b.operation='INTERSECT';b.object=k;b.solver='EXACT';k.hide_render=True;k['cut']=1
rot=(0,0,0)
if name=='work': # a briefcase
    box((0,0,0),(2.5,.72,1.62),BLK,.17,seg=10)
    seam((2.5,.72,1.62),.17,(4,4,.035),(0,0,.16),ALU)
    for x in(-.72,.72):
        box((x,-.385,.13),(.3,.08,.3),ALU,.035);cyl((x,-.43,.13),.045,.03,RUB,.008,(R(90),0,0))
    tube([(-.5,0,.8),(-.47,0,1.08),(-.3,0,1.17),(.3,0,1.17),(.47,0,1.08),(.5,0,.8)],.075,SAT)
    for x in(-.5,.5):box((x,0,.83),(.24,.24,.1),ALU,.03)
    rot=(0,0,R(-28))
elif name=='talk': # a studio microphone
    cyl((0,0,.62),.55,1.0,DARK,.05);
    for i in range(15):tor((0,0,.2+i*.062),.553,.017,ALU)
    sph((0,0,1.1),.553,DARK,(1,1,.72));
    for i in range(7):
        a=R(8+i*12);tor((0,0,1.1+.553*.72*math.sin(a)),.556*math.cos(a),.014,ALU)
    cyl((0,0,-.42),.57,1.12,BLK,.09);tor((0,0,.12),.565,.03,BLU);cyl((0,-.55,-.4),.07,.1,ALU,.02,(R(90),0,0))
    tube([(-.74,0,.35),(-.78,0,-.3),(-.62,0,-.98),(0,0,-1.18),(.62,0,-.98),(.78,0,-.3),(.74,0,.35)],.06,ALU)
    for x in(-.68,.68):cyl((x,0,.2),.13,.16,SAT,.03,(0,R(90),0))
    cyl((0,0,-1.4),.07,.45,ALU,.01);cyl((0,0,-1.66),.62,.1,BLK,.045)
    rot=(R(0),0,R(-24))
elif name=='film': # a clapperboard
    box((0,0,-.35),(2.5,.14,1.55),BLK,.07);box((0,0,.55),(2.5,.17,.3),WHT,.04)
    import random
    def stripes(y0,z,ang,px):
        for i in range(5):
            x=-1.0+i*.5
            me=bpy.data.meshes.new('s');d=.1;h=.15;w=.125
            v=[(x-w-.08,-d,-h),(x+w-.08,-d,-h),(x+w+.08,-d,h),(x-w+.08,-d,h),(x-w-.08,d,-h),(x+w-.08,d,-h),(x+w+.08,d,h),(x-w+.08,d,h)]
            v=[(a,b*.92,c) for a,b,c in v]
            me.from_pydata(v,[],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]);o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);me.materials.append(BLK)
            o.rotation_euler=(0,ang,0);c,s=math.cos(ang),math.sin(ang);o.location=(px[0],0,px[1])
    stripes(0,0,0,(0,.55))
    a=R(-20);px,pz=-1.2,.74;cx,cz=px+math.cos(a)*1.2-math.sin(-a)*0,pz-math.sin(a)*1.2+.15
    b=box((cx,0,cz),(2.5,.17,.3),WHT,.04,(0,a,0));stripes(0,0,a,(cx,cz))
    cyl((-1.12,0,.74),.09,.24,ALU,.02,(R(90),0,0))
    for z,w in((-.0,2.1),(-.36,2.1),(-.72,2.1)):box((0,-.075,z),(w,.012,.014),ALU,.002)
    for x in(-.35,.35):box((x,-.075,-.18),(.014,.012,.36),ALU,.002)
    cyl((.0,-.08,-.93),.075,.03,BLU,.008,(R(90),0,0))
    rot=(0,0,R(-26))
elif name=='trip': # a cabin case
    box((0,0,0),(1.6,.78,2.25),SAT,.2,seg=12)
    for i in range(7):box((-.54+i*.18,-.395,0),(.07,.05,1.78),SAT,.022)
    seam((1.6,.78,2.25),.2,(4,.04,4),(0,.06,0),ALU)
    for x in(-.36,.36):cyl((x,.12,1.42),.04,.7,ALU,.005)
    box((0,.12,1.78),(.92,.13,.12),BLK,.05);box((.56,-.43,.9),(.1,.04,.22),BLU,.015)
    for x in(-.58,.58):
        for y in(-.24,.24):cyl((x,y,-1.24),.12,.1,RUB,.03,(0,R(90),0));box((x,y,-1.14),(.14,.14,.08),DARK,.02)
    rot=(0,0,R(-30))
elif name=='sci': # a flask
    o=lathe([(0,-1.0),(.86,-1.0),(1.0,-.95),(1.05,-.84),(1.0,-.7),(.33,.55),(.3,.66),(.3,1.12),(.4,1.18),(.38,1.22),(.26,1.17),(.25,.66),(.28,.52),(.94,-.7),(.98,-.83),(.95,-.9),(.85,-.94),(0,-.94)],GLS)
    lathe([(0,-.935),(.84,-.935),(.93,-.895),(.96,-.83),(.92,-.7),(.6,-.1),(0,-.1)],LIQ)
    for p,r in(((-.12,-.1,.12),.1),((.12,0,.42),.065),((0,.05,.72),.045),((.25,-.2,-.35),.09),((-.35,-.2,-.5),.06)):sph(p,r,GLS)
    rot=(0,0,0)
elif name=='book':
    for i,(m,z,a) in enumerate(((BLK,-.5,8),(ALU,-.06,-10),(BLU,.36,14))):
        e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
        for o in(box((0,0,z+.16),(2.1,1.5,.05),m,.02),box((0,0,z-.16),(2.1,1.5,.05),m,.02),box((-1.04,0,z),(.06,1.5,.36),m,.025),box((.0,0,z),(2.0,1.4,.28),WHT,.01)):o.parent=e
        e.rotation_euler=(0,0,R(a))
    rot=(0,0,R(30))
elif name=='level': # six steps, three of them walked
    for i in range(6):
        h=.34+i*.34;box((-1.25+i*.5,0,h/2-1),(.46,1.0,h),BLU if i<3 else BLK,.07,seg=8)
    rot=(0,0,R(-32))
elif name=='day': # a timer
    cyl((0,0,0),1.15,.42,BLK,.12,(R(90),0,0));tor((0,-.2,0),1.06,.055,ALU,(R(90),0,0))
    n=60
    for i in range(n):
        a=2*math.pi*i/n;on=i<36
        box((math.sin(a)*.86,-.215,math.cos(a)*.86),(.035,.03,.17 if i%5 else .24),LIT if on else ALU,.008,(0,a,0),2)
    cyl((0,-.23,0),.5,.06,SAT,.025,(R(90),0,0));cyl((0,0,1.27),.13,.24,ALU,.04);cyl((0,0,1.17),.19,.07,DARK,.02)
    rot=(0,0,R(-24))
elif name=='note': # what Ray writes down
    box((0,0,0),(1.7,.34,2.3),BLK,.09,seg=8);box((.05,0,0),(1.7,.24,2.2),WHT,.03);box((.62,0,0),(.1,.37,2.33),BLU,.03)
    k=R(16);a=Vector((math.sin(k),0,math.cos(k)));c=Vector((-.12,-.32,.02))
    cyl(c,.085,1.7,ALU,.02,(0,k,0));cyl(c+a*.78,.09,.3,SAT,.03,(0,k,0))
    bpy.ops.mesh.primitive_cone_add(radius1=.012,radius2=.085,depth=.22,location=c-a*.95,rotation=(0,k,0),vertices=64);fin(bpy.context.object,SAT)
    rot=(0,0,R(-26))
root=bpy.data.objects.new('root',None);bpy.context.collection.objects.link(root)
for o in list(S.objects):
    if o is not root and o.parent is None and o.type in('MESH','CURVE','EMPTY'):o.parent=root
root.rotation_euler=rot;bpy.context.view_layer.update()
def light(l,s,e,c,tgt=(0,0,0),sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.color=c;d.size=s;d.shape='RECTANGLE';d.size_y=sy or s;o=bpy.data.objects.new('a',d);o.location=l;o.rotation_euler=(Vector(tgt)-Vector(l)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
light((-3.2,-3.6,4.4),2.6,420,(1,1,1));light((4.2,-1.2,1.6),1.1,430,(.12,.36,1),sy=4.4);light((-4.4,1.6,.6),1,330,(.3,.62,1),sy=4.4);light((0,3.6,3.8),3.4,360,(.8,.9,1));light((0,-5,-1.5),3,60,(.6,.75,1))
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.09,.13,.24,1);W.node_tree.nodes['Background'].inputs[1].default_value=.6
c=bpy.data.cameras.new('c');c.lens=78;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
dg=bpy.context.evaluated_depsgraph_get();pts=[]
for o in S.objects:
    if o.type in('MESH','CURVE') and not o.hide_render:
        e=o.evaluated_get(dg);pts+=[e.matrix_world@Vector(v) for v in e.bound_box]
mn=Vector(min(p[i] for p in pts) for i in range(3));mx=Vector(max(p[i] for p in pts) for i in range(3));mid=(mn+mx)/2
d=Vector((0,-1,.34)).normalized();co.location=mid+d*10;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
bpy.context.view_layer.update();cs=[]
for p in pts:cs+=list(p)
co.location,sc=co.camera_fit_coords(bpy.context.evaluated_depsgraph_get(),cs);co.location=co.location+d*.9
S.render.filepath=(sys.argv[4] if len(sys.argv)>4 else '/tmp')+f'/{name}.png';bpy.ops.render.render(write_still=True);print('ok',name)
