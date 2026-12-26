# turn.py <thing> <size> <samples> <folder> <frames> : the thing turns into its place, frame by frame. Made of things.py
# Objects for lessons and the profile, own renders in Blender (pip install bpy into its own environment).
# level1…level6: so many steps are walked; day10…day60: so many minutes are lit
# python things.py <work|talk|film|trip|sci|book|level|day|note|chat|keys|cap|hear|gram|word|write|music|sport|tech|games|food|fly|biz|art|mind|plant|auto|style|past> <pixels> <samples> [folder]
import bpy,sys,math
from math import radians as R
from mathutils import Vector,Matrix
import re
full=sys.argv[1];name=re.sub(r'\d+$','',full);num=int(full[len(name):] or 0);size=int(sys.argv[2]);smp=int(sys.argv[3])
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
def circ(r,x=0,z=0,n=72):return [(x+r*math.cos(2*math.pi*i/n),z+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def rr(w,h,r,n=10): # a rounded rectangle, from the lower left corner on
    o=[]
    for x,z,a in((-1,-1,180),(1,-1,270),(1,1,0),(-1,1,90)):
        for i in range(n+1):t=R(a+90*i/n);o.append((x*(w/2-r)+r*math.cos(t),z*(h/2-r)+r*math.sin(t)))
    return o
# flat outlines (x, z) given depth; the second and further ones are holes; soft: the points are joined by curves
def ext(outs,d,m,bev=.03,at=(0,0,0),soft=False):
    c=bpy.data.curves.new('e','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(.001,d/2-bev);c.bevel_depth=bev;c.bevel_resolution=5;c.offset=-bev
    for q in outs:
        round_=soft and len(q)<40
        s=c.splines.new('BEZIER' if round_ else 'POLY')
        if round_:
            s.bezier_points.add(len(q)-1)
            for p,v in zip(s.bezier_points,q):p.co=(v[0],v[1],0);p.handle_left_type=p.handle_right_type='AUTO'
            s.resolution_u=16
        else:
            s.points.add(len(q)-1)
            for p,v in zip(s.points,q):p.co=(v[0],v[1],0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new('e',c);bpy.context.collection.objects.link(o);c.materials.append(m);o.location=at;o.rotation_euler=(R(90),0,0);return o
def group(l):
    e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
    for o in l:o.parent=e
    return e
def letter(t,at,h,m):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=h;c.extrude=.012;c.align_x='CENTER';c.align_y='CENTER';o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);o.location=at
    f=[p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if __import__('os').path.exists(p)]
    if f:c.font=bpy.data.fonts.load(f[-1])
    return o
STEEL=mat('steel',(.34,.36,.41),1,.2);SKY=mat('sky',(.2,.52,1),0,.3,.4);DEEP=mat('deep',(.006,.025,.3),0,.3,.4);LEAF=mat('leaf',(.012,.07,.3),0,.3,.5);LENS=mat('lens',(.004,.03,.22),.5,.06,.8)
SCR=mat('scr',(.002,.006,.03),0,.12,.6);DIM=mat('dim',(.02,.05,.2),0,.4,0,0,(.03,.09,.4),1)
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
        h=.34+i*.34;box((-1.25+i*.5,0,h/2-1),(.46,1.0,h),BLU if i<(num or 3) else BLK,.07,seg=8)
    rot=(0,0,R(-32))
elif name=='day': # a timer
    cyl((0,0,0),1.15,.42,BLK,.12,(R(90),0,0));tor((0,-.2,0),1.06,.055,ALU,(R(90),0,0))
    n=60
    for i in range(n):
        a=2*math.pi*i/n;on=i<(num or 36)
        box((math.sin(a)*.86,-.215,math.cos(a)*.86),(.035,.03,.17 if i%5 else .24),LIT if on else ALU,.008,(0,a,0),2)
    cyl((0,-.23,0),.5,.06,SAT,.025,(R(90),0,0));cyl((0,0,1.27),.13,.24,ALU,.04);cyl((0,0,1.17),.19,.07,DARK,.02)
    rot=(0,0,R(-24))
elif name=='note': # what Ray writes down
    box((0,0,0),(1.7,.34,2.3),BLK,.09,seg=8);box((.05,0,0),(1.7,.24,2.2),WHT,.03);box((.62,0,0),(.1,.37,2.33),BLU,.03)
    k=R(16);a=Vector((math.sin(k),0,math.cos(k)));c=Vector((-.12,-.32,.02))
    cyl(c,.085,1.7,ALU,.02,(0,k,0));cyl(c+a*.78,.09,.3,SAT,.03,(0,k,0))
    bpy.ops.mesh.primitive_cone_add(radius1=.012,radius2=.085,depth=.22,location=c-a*.95,rotation=(0,k,0),vertices=64);fin(bpy.context.object,SAT)
    rot=(0,0,R(-26))
elif name=='chat': # two speech bubbles
    def bub(w,h,r,side):
        q=[(side*(w/2-r-.02),-h/2),(side*(w/2+.02),-h/2-.34),(side*(w/2-r-.52),-h/2)] if side<0 else [(w/2-r-.52,-h/2),(w/2+.02,-h/2-.34),(w/2-r-.02,-h/2)]
        o=rr(w,h,r);k=[i for i,a in enumerate(o) if abs(a[1]+h/2)<1e-6];l=sorted(k,key=lambda i:o[i][0]);i=max(k);j=min(k)
        # the lower side is walked from left to right, the tail goes in there
        return o[:l[0]+1]+q+o[l[0]+1:]
    ext([bub(2.1,1.35,.42,-1)],.42,BLK,.1,(-.3,.32,.42));ext([bub(1.7,1.05,.36,1)],.4,BLU,.1,(.62,-.36,-.5))
    for x in(-.42,0,.42):sph((x-.3,.32-.31,.62),.115,ALU,(1,.6,1))
    for z,w in((.12,1.0),(-.14,.62)):ext([rr(w,.1,.049)],.04,WHT,.012,(.62-.5+w/2,-.67,-.5+z))
    rot=(0,0,R(-24))
elif name=='keys': # keys of a flat
    def key(at,k,m):
        g=[ext([circ(.46),circ(.17,0,.16)],.15,m,.035),box((0,0,-1.1),(.2,.13,1.4),m,.04)]+[box((x,0,z),(w,.12,.13),m,.025) for x,z,w in((.2,-1.68,.3),(.17,-1.44,.24),(.2,-1.2,.3))]+[box((0,-.075,-1.0),(.05,.03,1.1),DARK,.01)]
        e=group(g);e.location=at;e.rotation_euler=(0,k,0)
    key((-.32,.02,-.32),R(24),ALU);key((.0,.2,-.4),R(-6),DARK)
    tor((-.02,0,.42),.5,.035,ALU,(R(90),0,R(14)))
    h=ext([[(-.52,-.55),(.52,-.55),(.52,.16),(0,.62),(-.52,.16)],circ(.09,0,.34),[(-.13,-.4),(.13,-.4),(.13,-.06),(-.13,-.06)]],.16,BLU,.04,(.86,-.12,-.42));h.rotation_euler=(R(90),0,0);h.rotation_euler.rotate_axis('Z',R(20))
    rot=(0,0,R(-20))
elif name=='cap': # a graduate's cap
    lathe([(0,-.62),(.78,-.62),(.8,-.6),(.86,.0),(.86,.12),(0,.12)],BLK)
    tor((0,0,-.56),.79,.035,BLU);box((0,0,.2),(2.15,2.15,.1),SAT,.035,(0,0,R(45)));cyl((0,0,.28),.11,.07,ALU,.03)
    tube([(0,0,.3),(.5,-.3,.3),(1.05,-.52,.27),(1.16,-.6,.0),(1.17,-.61,-.45)],.028,BLU);cyl((1.17,-.61,-.5),.075,.16,ALU,.02)
    for i in range(14):
        a=2*math.pi*i/14;tube([(1.17+.045*math.cos(a),-.61+.045*math.sin(a),-.56),(1.17+.1*math.cos(a),-.61+.1*math.sin(a),-1.02)],.022,BLU)
    rot=(R(16),0,R(-18))
elif name=='hear': # headphones
    n=[(1.02*math.cos(R(a)),0,1.12*math.sin(R(a))+.1) for a in range(-4,185,12)]
    tube(n,.085,SAT);tube([(x*.93,0,z*.94) for x,_,z in n[4:-4]],.12,RUB)
    for s in(-1,1):
        cyl((s*1.04,0,-.02),.06,.5,ALU,.01)
        cyl((s*1.02,0,-.52),.56,.26,BLK,.09,(0,R(90),0));cyl((s*1.16,0,-.52),.4,.05,ALU,.02,(0,R(90),0));cyl((s*1.19,0,-.52),.33,.04,SAT,.015,(0,R(90),0))
        tor((s*.86,0,-.52),.4,.16,RUB,(0,R(90),0));tor((s*.91,0,-.52),.555,.028,BLU,(0,R(90),0))
    rot=(0,0,R(-38))
elif name=='gram': # a set square and a ruler
    ext([[(-1.25,-1.0),(1.35,-1.0),(-1.25,1.35)],[(-.86,-.62),(.36,-.62),(-.86,.46)]],.12,LIQ,.03,(0,.12,0))
    for i in range(20):box((-1.05+i*.1,.05,-.94),(.012,.02,.07 if i%5 else .13),WHT,0,seg=1)
    g=[box((0,0,0),(2.9,.1,.44),ALU,.03)]+[box((-1.35+i*.1,-.055,.22-(.06 if i%5 else .1)),(.014,.012,.1 if i%5 else .18),RUB,0,seg=1) for i in range(28)]+[cyl((1.28,-.03,-.06),.06,.08,RUB,.01,(R(90),0,0))]
    e=group(g);e.rotation_euler=(0,R(-38),0);e.location=(.22,-.14,.02)
    rot=(0,0,R(-22))
elif name=='word': # three keys of a keyboard
    for t,x,y,m,c in(('A',-.62,.62,BLK,WHT),('B',.62,.62,BLU,WHT),('C',0,-.62,BLK,WHT)):
        me=bpy.data.meshes.new('k');a,b=.58,.45
        v=[(-a,-a,-.32),(a,-a,-.32),(a,a,-.32),(-a,a,-.32),(-b,-b+.03,.32),(b,-b+.03,.32),(b,b+.03,.32),(-b,b+.03,.32)]
        me.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);o=bpy.data.objects.new('k',me);bpy.context.collection.objects.link(o);o.location=(x,y,0);fin(o,m,.13,8)
        letter(t,(x,y+.02,.325),.62,c)
    rot=(R(40),0,R(-16));rot=(R(38),R(0),R(-20))
elif name=='write': # a fountain pen and a line of ink
    g=[lathe([(0,2.2),(.12,2.18),(.17,2.1),(.19,1.2),(.2,.62),(.2,.6),(0,.6)],BLK),lathe([(0,.62),(.205,.62),(.205,.5),(0,.5)],ALU),lathe([(0,.5),(.18,.5),(.14,.0),(.15,-.05),(0,-.05)],SAT),box((0,-.2,1.62),(.07,.05,.95),ALU,.02),sph((0,-.2,1.16),.06,ALU)]
    n=ext([[(-.13,.02),(-.14,-.2),(-.02,-.62),(.02,-.62),(.14,-.2),(.13,.02)],circ(.03,0,-.2)],.05,ALU,.012,(0,-.03,0));n2=box((0,-.065,-.42),(.012,.01,.36),RUB,0,seg=1)
    e=group(g+[n,n2]);e.rotation_euler=(R(-14),R(34),0);e.location=(.02,0,-.72);e.scale=(1.5,1.5,1.12)
    tube([(-1.75,-.12,-1.2),(-1.5,-.12,-.92),(-1.3,-.12,-1.28),(-1.08,-.12,-.94),(-.9,-.12,-1.28),(-.66,-.12,-1.0),(-.5,-.12,-1.26),(-.33,-.12,-1.24)],.05,BLU)
    rot=(0,0,R(-14))
elif name=='music': # a record half out of its sleeve
    box((-.42,.1,0),(2.1,.14,2.1),SAT,.03);ext([circ(.62)],.03,BLU,.008,(-.42,-.03,.0));ext([circ(.3)],.03,BLK,.008,(-.42,-.05,.0))
    cyl((.62,.1,0),.98,.05,BLK,.012,(R(90),0,0),160)
    for i in range(17):tor((.62,.072,0),.42+i*.032,.0075,DARK,(R(90),0,0))
    cyl((.62,.075,0),.34,.03,BLU,.008,(R(90),0,0));cyl((.62,.055,0),.045,.03,RUB,.004,(R(90),0,0))
    o=box((-.42,.0,0),(2.1,.05,2.1),SAT,.02);rot=(0,0,R(-24))
elif name=='sport': # a dumbbell
    cyl((0,0,0),.13,1.5,ALU,.02,(0,R(90),0))
    for i in range(12):tor((-.36+i*.065,0,0),.13,.016,DARK,(0,R(90),0))
    for s in(-1,1):
        cyl((s*.66,0,0),.74,.3,RUB,.06,(0,R(90),0));cyl((s*.96,0,0),.6,.26,BLK,.06,(0,R(90),0));cyl((s*1.2,0,0),.44,.2,BLK,.05,(0,R(90),0));tor((s*.82,0,0),.63,.03,BLU,(0,R(90),0));cyl((s*1.33,0,0),.17,.12,ALU,.03,(0,R(90),0))
    rot=(0,R(16),R(-40))
elif name=='tech': # a laptop
    box((0,0,-.72),(2.7,1.8,.11),ALU,.045);box((0,-.02,-.662),(2.35,.86,.01),RUB,.004).location.y=.26
    for r in range(4):
        for c in range(12):box((-1.05+c*.191,.56-r*.2,-.645),(.16,.165,.03),SAT,.012,seg=2)
    box((0,-.52,-.664),(.86,.5,.012),DARK,.005)
    a=R(-14);g=[box((0,0,.86),(2.7,.075,1.74),BLK,.035),box((0,-.036,.88),(2.54,.012,1.56),SCR,.003)]+[ext([rr(w,.13,.06)],.02,m,.004,(x,-.05,z)) for x,z,w,m in((-.55,1.3,1.1,LIT),(-.35,1.05,1.5,DIM),(-.65,.8,.9,DIM),(-.2,.55,1.8,DIM))]
    e=group(g);e.location=(0,.88,-.68);e.rotation_euler=(a,0,0);rot=(0,0,R(-28))
elif name=='games': # a gamepad
    o=ext([[(-.55,.62),(0,.6),(.55,.62),(.95,.6),(1.25,.3),(1.48,-.35),(1.42,-.86),(1.1,-.9),(.82,-.55),(.55,-.32),(0,-.3),(-.55,-.32),(-.82,-.55),(-1.1,-.9),(-1.42,-.86),(-1.48,-.35),(-1.25,.3),(-.95,.6)]],.42,BLK,.17,(0,0,0),True)
    f=-.36
    for x in(-.42,.42):cyl((x,f-.02,-.08),.25,.1,SAT,.03,(R(90),0,0));cyl((x,f-.12,-.08),.09,.2,RUB,.01,(R(90),0,0));cyl((x,f-.23,-.08),.19,.09,RUB,.035,(R(90),0,0));tor((x,f-.05,-.08),.25,.018,ALU,(R(90),0,0))
    for w,h in((.42,.14),(.14,.42)):box((-.9,f-.04,.24),(w,.12,h),SAT,.03)
    for x,z,m in((0,.16,BLU),(0,-.16,ALU),(.16,0,ALU),(-.16,0,ALU)):cyl((.9+x,f-.04,.24+z),.075,.12,m,.025,(R(90),0,0))
    ext([rr(.5,.26,.08)],.04,DARK,.012,(0,f-.0,.3));ext([rr(.3,.035,.016)],.03,LIT,.004,(0,f-.03,.3))
    for x in(-.9,.9):box((x,.06,.5),(.56,.3,.26),SAT,.09)
    rot=(R(18),0,R(-20))
elif name=='food': # a dish under a cover
    lathe([(0,-.7),(1.05,-.7),(1.45,-.58),(1.5,-.55),(1.48,-.52),(1.05,-.62),(0,-.62)],ALU)
    lathe([(1.13,-.6)]+[(1.12*math.cos(R(a)),-.52+1.12*math.sin(R(a))) for a in range(0,90,5)]+[(0,.6)],STEEL);tor((0,0,-.55),1.13,.045,BLU)
    cyl((0,0,.64),.07,.16,ALU,.02);sph((0,0,.8),.14,ALU);rot=(0,0,0)
elif name=='fly': # an aeroplane
    n=[(0,-1.75),(.05,-1.7),(.12,-1.4),(.2,-1.0),(.25,-.6),(.26,.9),(.24,1.25),(.18,1.5),(.09,1.66),(0,1.7)]
    f=lathe(n,WHT);f.rotation_euler=(0,R(90),0)
    def wing(q,m,y,z,d=.07):
        o=ext([q],d,m,.02,(0,0,z));o.rotation_euler=(0,0,0);return o
    for s in(-1,1):
        o=wing([(.55,s*.15),(-.35,s*1.85),(-.68,s*1.85),(-.3,s*.15)],DARK,0,-.08)
        wing([(-1.2,s*.1),(-1.58,s*.72),(-1.78,s*.72),(-1.62,s*.1)],DARK,0,.06,.05)
        cyl((.16,s*.72,-.26),.13,.5,ALU,.03,(0,R(90),0));cyl((.42,s*.72,-.26),.1,.03,RUB,.005,(0,R(90),0));box((.0,s*.72,-.15),(.3,.04,.16),DARK,.01)
    ext([[(-1.1,.18),(-1.55,.86),(-1.82,.86),(-1.68,.1)]],.06,BLU,.02)
    for i in range(17):
        for s in(-1,1):sph((-.95+i*.13,s*.247,.075),.026,RUB,(1,.4,1.3))
    rot=(R(24),R(-20),R(-34))
elif name=='biz': # coins
    for x,y,n in((-.92,.0,4),(0,.0,8),(.92,.0,12)):
        for i in range(n):
            dx=.03*math.sin(i*2.4+x);dy=.03*math.cos(i*1.7+x);top=i==n-1
            cyl((x+dx,y+dy,-1+i*.17),.43,.15,BLU if top else ALU if i%2 else STEEL,.025);tor((x+dx,y+dy,-.927+i*.17),.34,.012,WHT if top else DARK)
    rot=(0,0,R(-24))
elif name=='art': # a palette and a brush
    g=[ext([[(-1.35,.1),(-1.1,.72),(-.4,1.05),(.45,1.0),(1.15,.6),(1.4,-.05),(1.1,-.45),(.62,-.38),(.35,-.62),(.3,-.95),(-.25,-1.05),(-.95,-.75)],circ(.17,.52,-.0)],.1,BLK,.04,(0,0,0),True)]
    for x,z,r,m in((-.95,.18,.23,BLU),(-.6,.62,.21,WHT),(0,.74,.23,SKY),(.6,.62,.2,ALU),(-.72,-.36,.24,DEEP),(-.12,-.62,.2,LIT)):g.append(sph((x,-.1,z),r,m,(1,.42,.92)))
    e=group(g);b=[cyl((0,0,.55),.065,1.9,SAT,.03),cyl((0,0,-.55),.085,.4,ALU,.015),lathe([(0,-1.28),(.03,-1.2),(.1,-.98),(.095,-.75),(0,-.75)],BLU)]
    e2=group(b);e2.rotation_euler=(0,R(40),0);e2.location=(.42,-.42,.18);rot=(0,0,R(-20))
elif name=='mind': # a head with a light in it
    ext([[(-.55,-1.25),(-.62,-.7),(-.95,-.15),(-1.0,.42),(-.68,1.0),(-.05,1.22),(.55,1.02),(.86,.52),(.87,.2),(1.0,-.1),(1.1,-.27),(.9,-.36),(.92,-.52),(.86,-.68),(.72,-.86),(.5,-.92),(.38,-1.06),(.42,-1.25)],circ(.5,-.1,.36)],.5,BLK,.09,(0,0,0),True)
    tor((-.1,-.3,.36),.53,.03,ALU,(R(90),0,0));sph((-.1,0,.36),.3,LIT)
    for k in(0,60,120):o=tor((-.1,0,.36),.42,.014,ALU,(R(90),0,0));o.rotation_euler=(R(90),R(k),R(50))
    rot=(0,0,R(-26))
elif name=='plant': # a plant in a pot
    lathe([(0,-1.25),(.46,-1.25),(.5,-1.22),(.64,-.42),(.64,-.36),(.56,-.36),(.54,-.44),(0,-.44)],SAT);tor((0,0,-.5),.635,.022,ALU)
    def leaf(a,ln,up,w,m):
        me=bpy.data.meshes.new('f');vs=[];fs=[];n=22;k=8
        for i in range(n+1):
            t=i/n;th=up-1.55*t*t*(1.25-up*.45);W0=w*math.sin(math.pi*min(1,t**.8))**.8*(1 if t<1 else 0)
            if i==0:x,z=.04,-.44
            else:x+=ln/n*math.cos(th);z+=ln/n*math.sin(th)
            for j in range(k+1):
                u=j/k*2-1;y=u*W0;d=.22*W0*abs(u)**1.3;X=x-d*math.sin(th);Z=z+d*math.cos(th);vs.append((X*math.cos(a)-y*math.sin(a),X*math.sin(a)+y*math.cos(a),Z))
        for i in range(n):
            for j in range(k):q=i*(k+1)+j;fs.append((q,q+1,q+k+2,q+k+1))
        me.from_pydata(vs,[],fs);o=bpy.data.objects.new('f',me);bpy.context.collection.objects.link(o);t=o.modifiers.new('s','SOLIDIFY');t.thickness=.022;fin(o,m)
    for i,(a,l,u) in enumerate(((20,1.75,1.25),(82,1.6,1.3),(150,1.8,1.22),(205,1.65,1.2),(262,1.55,1.15),(318,1.8,1.25),(50,1.9,1.48),(178,1.95,1.5),(292,1.7,1.42))):leaf(R(a),l,u,.27,LEAF if i%3 else BLU)
    rot=(0,0,0)
elif name=='auto': # a steering wheel
    tor((0,0,0),1.18,.145,RUB,(R(90),0,0));tube([(1.18*math.sin(R(a)),-.12,1.18*math.cos(R(a))) for a in range(-9,10,3)],.06,BLU)
    ext([[(-.5,.28),(0,.36),(.5,.28),(.46,-.2),(.2,-.46),(-.2,-.46),(-.46,-.2)]],.24,SAT,.08,(0,-.06,0),True)
    for s in(-1,1):box((s*.78,0,.06),(.72,.12,.24),ALU,.05,(0,s*R(6),0));ext([rr(.24,.13,.05)],.05,RUB,.015,(s*.66,-.09,.05))
    box((0,0,-.78),(.3,.12,.7),ALU,.05);box((0,-.07,-.78),(.1,.03,.42),RUB,.012);cyl((0,-.26,.0),.13,.03,ALU,.01,(R(90),0,0));cyl((0,.2,0),.2,.5,BLK,.03,(R(90),0,0))
    rot=(R(-12),0,R(-28))
elif name=='style': # sunglasses
    L=lambda s:[(s*a,b) for a,b in((.16,.3),(.6,.4),(1.12,.36),(1.22,.08),(1.05,-.36),(.66,-.46),(.3,-.3))]
    H=lambda s:[(s*a,b) for a,b in((.25,.21),(.62,.3),(1.04,.26),(1.11,.06),(.97,-.27),(.66,-.35),(.37,-.22))]
    for s in(-1,1):
        ext([L(s),H(s)],.1,BLK,.04,(0,0,0),True);ext([H(s)],.03,LENS,.004,(0,0,0),True)
        box((s*1.19,.06,.22),(.12,.16,.16),ALU,.03);tube([(s*1.2,.1,.22),(s*1.2,1.0,.22),(s*1.18,1.35,.2),(s*1.15,1.65,-.12)],.05,BLK)
    tube([(-.2,-.0,.18),(0,-.03,.25),(.2,0,.18)],.055,ALU);rot=(R(8),0,R(-32))
elif name=='past': # a column
    me=bpy.data.meshes.new('f');n=240;k=16;vs=[];fs=[]
    for j in range(k+1):
        z=-1.02+j*2.0/k;r=.5-.09*j/k
        for i in range(n):a=2*math.pi*i/n;q=r-.05*abs(math.sin(a*9))**.7;vs.append((q*math.cos(a),q*math.sin(a),z))
    for j in range(k):
        for i in range(n):a=j*n+i;b=j*n+(i+1)%n;fs.append((a,b,b+n,a+n))
    me.from_pydata(vs,[],fs);o=bpy.data.objects.new('f',me);bpy.context.collection.objects.link(o);fin(o,WHT)
    box((0,0,-1.36),(1.4,1.4,.2),BLK,.03);cyl((0,0,-1.2),.6,.14,WHT,.06);tor((0,0,-1.1),.51,.05,BLU)
    box((0,0,1.3),(1.42,1.2,.13),BLK,.03);box((0,0,1.14),(1.1,.9,.2),WHT,.04)
    for x in(-.58,.58):
        cyl((x,0,1.03),.27,.96,WHT,.03,(R(90),0,0))
        for y in(-.49,.49):tor((x,y,1.03),.19,.03,ALU,(R(90),0,0));cyl((x,y,1.03),.07,.06,ALU,.015,(R(90),0,0))
    rot=(0,0,R(-28))
root=bpy.data.objects.new('root',None);bpy.context.collection.objects.link(root)
for o in list(S.objects):
    if o is not root and o.parent is None and o.type in('MESH','CURVE','EMPTY','FONT'):o.parent=root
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

import os
FR=int(sys.argv[5]);out=sys.argv[4]+'/'+full;os.makedirs(out,exist_ok=True)
co.location=co.location+d*(co.location-mid).length*.16 # other sides of it are wider
M0=root.matrix_world.copy();C=Vector((mid.x,mid.y,0))
S.render.threads_mode='FIXED';S.render.threads=2;S.render.use_persistent_data=True
only=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(FR)
for i in only:
    t=i/(FR-1);a=math.radians(-55)*(1-t) # even steps: the page gives them their speed
    root.matrix_world=Matrix.Translation(C)@Matrix.Rotation(a,4,'Z')@Matrix.Translation(-C)@M0
    bpy.context.view_layer.update();S.render.filepath=f'{out}/{i:02d}.png';bpy.ops.render.render(write_still=True)
print('ok',full)
