# python sheet.py out.png height a.png b.png …  pictures of any height side by side, each scaled to at most the height
import sys
from PIL import Image
out,H=sys.argv[1],int(sys.argv[2]); ims=[Image.open(x).convert('RGB') for x in sys.argv[3:]]
ims=[i.resize((round(i.width*H/i.height),H),Image.LANCZOS) if i.height>H else i for i in ims]
W=sum(i.width for i in ims)+10*(len(ims)+1); S=Image.new('RGB',(W,H+20),(120,120,130)); x=10
for i in ims: S.paste(i,(x,10)); x+=i.width+10
S.save(out); print(S.size)
