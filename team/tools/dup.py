# the same top-level name in two files breaks the page: classic scripts share one scope
import re,glob,collections
R='/home/user/9opamine.github.io/'
html=open(R+'index.html',encoding='utf-8').read()
files=re.findall(r'<script src="([\w.]+)\?',html)
also=[f.split('/')[-1] for f in glob.glob(R+'*.js') if f.split('/')[-1] not in files and f.split('/')[-1] not in ('worklet.js','sw.js')]
seen=collections.defaultdict(list)
for f in files+also:
    s=open(R+f,encoding='utf-8').read()
    for m in re.finditer(r'^(?:async )?(?:const|let|class|function|var)\s+(.+)$',s,re.M):
        d=m.group(1)
        if d.startswith('{') or d.startswith('['): names=re.findall(r'\w+',d.split('=')[0])
        else: names=[re.match(r'\*?\s*([\w$]+)',d).group(1)]
        # const a = 1, b = 2 on one line, only plain ones
        if m.group(0).startswith(('const','let')): names+=re.findall(r',\s*([A-Za-z_$][\w$]*)\s*=(?![=>])',re.sub(r'\([^()]*\)|\{[^{}]*\}|\[[^\[\]]*\]|`[^`]*`|\'[^\']*\'','',d))
        for n in names: seen[n].append(f)
bad={n:v for n,v in seen.items() if len(set(v))>1}
print('files',len(files+also),'names',len(seen),'double:',bad or 'none')
