# classes that the styles know and no script or page ever writes: python3 deadcss.py
import re,glob,io,sys
js=''.join(io.open(f,encoding='utf-8').read() for f in glob.glob('*.js')+['index.html'])
tok=set(re.findall(r'[A-Za-z_][\w-]*',js))
for f in sorted(glob.glob('*.css')):
    s=re.sub(r'/\*.*?\*/','',io.open(f,encoding='utf-8').read(),flags=re.S)
    s=re.sub(r'url\([^)]*\)','',s)
    s=re.sub(r'\{[^{}]*\}',lambda m:'{}',s)
    c=set(re.findall(r'\.([A-Za-z_][\w-]*)',s))
    print(f,len(c),'dead:',' '.join(sorted(x for x in c if x not in tok)))
