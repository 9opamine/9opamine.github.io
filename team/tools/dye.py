# The pictures of things for the site: cut to the thing, in two sizes and in the five colours of the light (core.js, Lit.all).
# python dye.py <folder with the renders> <img/things>
import sys,os,glob,numpy as np
from PIL import Image
SRC,OUT=sys.argv[1:3];only=sys.argv[3].split(',') if len(sys.argv)>3 else None
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
gam=lambda v:np.where(v<=.0031308,12.92*v,1.055*np.clip(v,0,None)**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
I1,I2=np.linalg.inv(M1),np.linalg.inv(M2)
# hue, how much of the colour stays, how much lighter the strongest colour is
DYE={'steel':(252,.14,.17),'green':(166,.62,.09),'amber':(52,.80,.17),'aura':(288,.92,.03)}
def dye(rgb,h,k,up):
    lab=np.cbrt(lin(rgb)@M1.T)@M2.T;L,a,b=lab[...,0],lab[...,1],lab[...,2];C=np.hypot(a,b);H=np.arctan2(b,a)
    # only what is blue: the metal and the white stay as they are
    d=np.abs((H-np.radians(262)+np.pi)%(2*np.pi)-np.pi);w=np.clip(1.6-d/np.radians(40),0,1);t=np.radians(h);L2=L+up*np.clip(C/.25,0,1)*w
    c=C*k;x=np.where(w>0,(1-w)*a+w*c*np.cos(t),a);y=np.where(w>0,(1-w)*b+w*c*np.sin(t),b)
    for _ in range(14): # back into what a screen can show, by less colour
        o=(np.stack([L2,x,y],-1)@I2.T)**3@I1.T;bad=((o<-.002)|(o>1.002)).any(-1)
        if not bad.any():break
        x=np.where(bad,x*.93,x);y=np.where(bad,y*.93,y)
    return gam(np.clip(o,0,1))
for f in sorted(glob.glob(SRC+'/*.png')):
    n=os.path.basename(f)[:-4]
    if only and n not in only:continue
    m=Image.open(f).convert('RGBA');m=m.crop(m.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox())
    for col in ['blue']+list(DYE):
        q=m
        if col!='blue':
            z=np.asarray(m,float)/255;z=z.copy();z[...,:3]=dye(z[...,:3],*DYE[col]);q=Image.fromarray((z*255+.5).clip(0,255).astype('uint8'),'RGBA')
        for size,sub,ql in((520,'',82),(168,'s/',82)):
            k=size/max(q.size);w=q.resize((max(1,round(q.width*k)),max(1,round(q.height*k))),Image.LANCZOS)
            d=f'{OUT}/{col}/{sub}';os.makedirs(d,exist_ok=True);w.save(d+n+'.webp',quality=ql,method=6,alpha_quality=90)
