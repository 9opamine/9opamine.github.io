# all screens of a grid in one picture, each with the same height
import sys
from PIL import Image
out,H=sys.argv[1],int(sys.argv[2]); ims=[]
for f in sys.argv[3:]:
    im=Image.open(f).convert('RGB'); k=H/im.height; ims.append(im.resize((max(1,round(im.width*k)),H),Image.LANCZOS))
rows=[[]]; w=0
for im in ims:
    if w+im.width+12>2560 and rows[-1]: rows.append([]); w=0
    rows[-1].append(im); w+=im.width+12
W=max(sum(i.width+12 for i in r) for r in rows)+12
o=Image.new('RGB',(W,len(rows)*(H+12)+12),(120,120,130)); y=12
for r in rows:
    x=12
    for im in r: o.paste(im,(x,y)); x+=im.width+12
    y+=H+12
o.save(out)
