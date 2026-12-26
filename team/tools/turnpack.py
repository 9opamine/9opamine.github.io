# The frames of turn.py, 8 by 5 in one file for every colour of the light, and where the last of them stands (TURN in way.js).
# python turnpack.py <folder with the frames> <img/way/turn> [names]
import sys,os,json,re,numpy as np
from PIL import Image
SRC,OUT=sys.argv[1:3];names=sys.argv[3].split(',') if len(sys.argv)>3 else sorted(os.listdir(SRC))
t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'dye.py')).read();exec(t[t.index('lin='):t.index('for f in sorted(')])
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../way.js')
for n in names:
    F=[Image.open(f'{SRC}/{n}/{i:02d}.png').convert('RGBA') for i in range(40)];B=[f.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for f in F]
    x0,y0,x1,y1=min(b[0] for b in B),min(b[1] for b in B),max(b[2] for b in B),max(b[3] for b in B);w,h=x1-x0,y1-y0;b=B[-1]
    S=Image.new('RGBA',(w*8,h*5))
    for i,f in enumerate(F):S.paste(f.crop((x0,y0,x1,y1)),(i%8*w,i//8*h))
    S=S.resize((round(w*.86)*8,round(h*.86)*5),Image.LANCZOS)
    m=[round((b[0]-x0)/w,4),round((b[1]-y0)/h,4),round((b[2]-b[0])/w,4),round((b[3]-b[1])/h,4),round(w/h,4)]
    for col in ['blue']+list(DYE):
        q=S
        if col!='blue':
            z=np.asarray(S,float)/255;z=z.copy();k=z[...,3]>0;z[k,:3]=dye(z[k,:3],*DYE[col]);q=Image.fromarray((z*255+.5).clip(0,255).astype('uint8'),'RGBA')
        d=f'{OUT}/{col}/';os.makedirs(d,exist_ok=True);q.save(d+n+'.webp',quality=50,method=5,alpha_quality=60)
        os.makedirs(d+'s',exist_ok=True);q.crop((0,0,q.width//8,q.height//5)).save(d+'s/'+n+'.webp',quality=74,method=5)
    s=open(P).read();a=s.index('const TURN = {')+14;e=s.index('}',a);T={k:v for k,v in re.findall(r'(\w+): (\[[^\]]*\])',s[a:e])};T[n]=json.dumps(m)
    open(P,'w').write(s[:a]+' '+', '.join(f'{k}: {v}' for k,v in sorted(T.items()))+' '+s[e:]);print(n,S.size,os.path.getsize(f'{OUT}/blue/{n}.webp')//1024,'KB',m)
