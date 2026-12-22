import re,glob,json,os,collections,sys
OUT='/tmp/claude-0/s/394193438995/scratchpad/fullread/out'
ROOTS=['/home/user/awannaphasch2016/karant/','/home/user/awannaphasch2016/ss-automation/','/home/user/awannaphasch2016/agent-kernel-mcp/','/home/user/org-brain/','/home/user/awannaphasch2016/']
BOOKS=[('0 Meaning and language',r'meaning|language|writing half|book 0|^0\b'),('1 Identity and record',r'identity|record|book 1|^1\b'),('2 Knowing',r'knowing|book 2|^2\b'),('3 Law and governing',r'law|govern|book 3|^3\b'),('4 Work',r'\bwork\b|book 4|^4\b'),('5 Infrastructure',r'infrastructure|book 5|^5\b'),('6 Communication',r'communicat|book 6|^6\b'),('7 The product',r'product|book 7|^7\b'),('8 Measuring it',r'measur|book 8|^8\b'),('9 The algebra',r'algebra|book 9|^9\b'),('Value and cost',r'value|cost'),('Thinking',r'thinking|behaviou?r'),('Mechanism and enforcement',r'mechanism|enforce'),('Time and mortality',r'time|mortal|experience'),('Patterns',r'pattern'),('The manual',r'manual|how-to'),('Closing: body, mind and soul',r'body|mind|soul|closing'),('Data flow (database stage)',r'data.?flow|database|schema')]
def book(b):
    l=b.lower()
    # first-named book wins: take text before '/', ';', ' and ', ','
    first=re.split(r'/|;|,| and | or |\+',l)[0].strip()
    for name,pat in BOOKS:
        if re.search(pat,first): return name
    for name,pat in BOOKS:
        if re.search(pat,l): return name
    return 'Unplaced: '+b.strip()[:40]
SLICEFILES={}
def slicefiles(sid):
    if sid not in SLICEFILES:
        try: SLICEFILES[sid]=[l.strip() for l in open(f'/tmp/claude-0/s/394193438995/scratchpad/fullread/slices/{sid}.txt') if l.strip()]
        except Exception: SLICEFILES[sid]=[]
        if sid.startswith('T1-31'): SLICEFILES[sid]+=['/home/user/org-brain/GLOSSARY.md','/home/user/org-brain/books/1-identity-and-record.md']
    return SLICEFILES[sid]
ALIAS={}
def aliases(sid):
    if sid in ALIAS: return ALIAS[sid]
    a={};pre={}
    try: head=open(f'{OUT}/{sid}.md').read().split('## New ideas')[0]
    except Exception: head=''
    for l in head.split('\n'):
        m=re.search(r'^- `?(\S+?)`? \([\d, a-z]+\)\s*=\s*`?(\w+)`?',l)
        if m: a[m.group(2)]=m.group(1)
        m=re.search(r'`?(\S+?)`? \(\d+\)\s+cited below as `?(\w+):',l)
        if m: a[m.group(2)]=m.group(1)
        for m in re.finditer(r'`(\w+/)`\s*=\s*`([^`]+)`',l): pre[m.group(1)]=m.group(2)
    fl=slicefiles(sid)
    if len(fl)==1 and not a: a['*']=fl[0]
    ALIAS[sid]=(a,pre); return ALIAS[sid]
def resolve(path,sid=None):
    path=path.strip().strip('`')
    if sid:
        a,pre=aliases(sid)
        if path in a: path=a[path]
        elif '*' in a and '/' not in path and '.' not in path: path=a['*']
        for _ in range(3):
            for k,v in pre.items():
                if path.startswith(k): path=v+path[len(k):]
    if os.path.isfile(path): return path
    if sid:
        fl=slicefiles(sid); comps=[c for c in path.split('/') if c]
        for k in range(len(comps),0,-1):
            suf='/'+'/'.join(comps[-k:])
            hit=[f for f in fl if f.endswith(suf)]
            if len(hit)==1: return hit[0]
            if len(hit)>1 and k==1: return None
    for r in ROOTS:
        if os.path.isfile(r+path): return r+path
    return None
cache={}
def lines_of(p):
    if p not in cache:
        try: cache[p]=open(p,errors='ignore').read().split('\n')
        except Exception: cache[p]=None
    return cache[p]
def norm(s): return re.sub(r'[^a-z0-9]+',' ',s.lower()).strip()
def verify(quote,ref,sid=None):
    m=re.match(r'\s*`?([^:`\s]+)`?:(\d+)(?:\s*[-–]\s*(\d+))?',ref.strip())
    if not m: return 'noref'
    p=resolve(m.group(1),sid)
    if not p: return 'nofile'
    L=lines_of(p)
    if L is None: return 'nofile'
    a=int(m.group(2)); b=int(m.group(3) or a)
    q=norm(quote)
    if len(q)<8: return 'short'
    # split on ellipses; every fragment must appear within window
    frags=[norm(f) for f in re.split(r'\.\.\.|…|" ?/ ?"|" "|”\s*/\s*“',quote) if len(norm(f))>=8] or [q]
    win=norm(' '.join(L[max(0,a-8):min(len(L),b+12)]))
    if all(f in win for f in frags): return 'ok'
    whole=norm(' '.join(L))
    if all(f in whole for f in frags): return 'ok-elsewhere'
    return 'miss'
ideas=[];terms=[];themes=[];cov=[]
for f in sorted(glob.glob(OUT+'/*.md')):
    sid=os.path.basename(f)[:-3]; sec=None
    for l in open(f).read().split('\n'):
        if l.startswith('## '): sec=l[3:].lower(); continue
        if not l.startswith('- '): continue
        body=l[2:]
        if sec and sec.startswith('coverage'):
            m=re.search(r'Read in full: (\d+)(?: of \d+)? files?,? (?:about )?([\d,]+)',body)
            if m: cov.append((sid,int(m.group(1)),int(m.group(2).replace(',',''))))
        elif sec and sec.startswith('new ideas'):
            m=re.match(r'\[([^\]]+)\]\s*(.*)',body)
            if not m: continue
            parts=[p.strip() for p in m.group(2).split(' | ')]
            idea=parts[0]; quote=parts[1].strip('"“”') if len(parts)>1 else ''; ref=parts[-1] if len(parts)>2 else ''
            ideas.append({'slice':sid,'book':book(m.group(1)),'rawbook':m.group(1),'idea':idea,'quote':quote,'ref':ref,'v':verify(quote,ref,sid) if quote and ref else 'noquote'})
        elif sec and sec.startswith('terms'):
            parts=[p.strip() for p in body.split(' | ')]
            if len(parts)>=3: terms.append({'slice':sid,'term':parts[0],'kind':parts[1],'meaning':parts[2] if len(parts)>3 else '','ref':parts[-1]})
        elif sec and sec.startswith('on the owner'):
            m=re.match(r'([^:]{2,60}):\s*(.*)',body)
            if m: themes.append({'slice':sid,'theme':m.group(1).strip().lower(),'text':m.group(2)})
json.dump({'ideas':ideas,'terms':terms,'themes':themes,'coverage':cov},open('/tmp/claude-0/s/394193438995/scratchpad/fullread/collated.json','w'),ensure_ascii=False)
print('slices',len(cov),'files',sum(c[1] for c in cov),'lines',sum(c[2] for c in cov))
print('ideas',len(ideas),'terms',len(terms),'themes',len(themes))
v=collections.Counter(i['v'] for i in ideas); print('quote check',dict(v))
b=collections.Counter(i['book'] for i in ideas)
for k,n in b.most_common(): print('%4d %s'%(n,k))

# ---- packs ----
PK='/tmp/claude-0/s/394193438995/scratchpad/fullread/packs'
import shutil
os.makedirs(PK,exist_ok=True)
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
byb=collections.defaultdict(list)
for i in ideas: byb[i['book']].append(i)
for bname,xs in byb.items():
    L=[f'# Source pack: {bname}','',f'{len(xs)} ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source\'s words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.','']
    for sid in sorted({x['slice'] for x in xs}):
        L.append(f'## From {sid}'); L.append('')
        for x in xs:
            if x['slice']==sid:
                v={'ok':'ok','ok-elsewhere':'ok-elsewhere'}.get(x['v'],'unchecked')
                L.append(f"- {x['idea']} | \"{x['quote']}\" | {x['ref']} [{v}]")
        L.append('')
    open(f'{PK}/{slug(bname)}.md','w').write('\n'.join(L))
# term census
tm=collections.OrderedDict()
for t in terms:
    for name in re.split(r'\s*[;,/]\s+|\s+·\s+',t['term']):
        name=name.strip().strip('`*"')
        if not (2<len(name)<60): continue
        k=name.lower()
        tm.setdefault(k,{'term':name,'kinds':set(),'refs':[],'meaning':t['meaning']})
        tm[k]['kinds'].add(t['kind'].lower()[:30]); tm[k]['refs'].append(f"{t['slice']}: {t['ref']}")
census=[{'term':v['term'],'kinds':sorted(v['kinds']),'n':len(v['refs']),'meaning':v['meaning'],'refs':v['refs'][:4]} for v in tm.values()]
json.dump(census,open(f'{PK}/term-census.json','w'),ensure_ascii=False)
print('distinct terms',len(census),'| named in 2+ slices',sum(1 for c in census if c['n']>1))
th=collections.Counter()
for t in themes:
    k=re.sub(r'[^a-z ]','',t['theme']).strip()
    for key in ('cost','analog','behavio','reality','experience','protocol','tool','abstraction','pattern','read','interactive','conscious','decision circuit','jev','journal'):
        if key in k: th[key]+=1; break
    else: th['other: '+k[:25]]+=1
print('themes',dict(th.most_common(18)))
L=['# What the readers found on the owner\'s themes','']
for key in ('cost','analog','behavio','reality','experience','protocol','tool','abstraction','pattern','read','interactive','conscious','decision','jev','journal'):
    xs=[t for t in themes if key in t['theme']]
    if not xs: continue
    L+=[f'## {key} ({len(xs)})','']+[f"- [{t['slice']}] {t['text']}" for t in xs]+['']
open(f'{PK}/owner-themes.md','w').write('\n'.join(L))
