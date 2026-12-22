# Turns the seventeen outline files into books.json for the owner's page.
import re,glob,os,json,collections
OUT='/tmp/claude-0/s/394193438995/scratchpad/outlines/out'
GH={'karant/':'https://github.com/Awannaphasch2016/Karant/blob/1738a6a7ccd2b97159e5abf43b82f9e7134c8b67/','ss-automation/':'https://github.com/Awannaphasch2016/ss-automation/blob/2850b3d5cb1cb744be63766fc62634b63f45a55a/','agent-kernel-mcp/':'https://github.com/Awannaphasch2016/agent-kernel-mcp/blob/aa95068/','org-brain/':'https://github.com/Awannaphasch2016/org-brain/blob/main/'}
def link(ref):
    ref=ref.strip().strip('`')
    m=re.match(r'(?:/home/user/(?:awannaphasch2016/)?)?(karant/|ss-automation/|agent-kernel-mcp/|org-brain/)([^:\s]+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?',ref)
    if not m: return None
    u=GH[m.group(1)]+m.group(2)
    if m.group(3): u+='#L'+m.group(3)+(('-L'+m.group(4)) if m.group(4) else '')
    return u
def field(block,label):
    m=re.search(rf'^- {label}:\s*(.*)$',block,re.M); return m.group(1).strip() if m else ''
books=[]
for f in sorted(glob.glob(OUT+'/[0-9][0-9]-*.md')):
    t=open(f).read(); n=int(os.path.basename(f)[:2])
    head=t.split('## Sections')[0]
    title=re.search(r'^# \d+\.\s*(.+)$',head,re.M).group(1).strip()
    oq=field(head,'Opening quote'); q,src=oq,''
    m=re.match(r'"(.+)"\s*\|\s*(.+)$',oq) or re.match(r'“(.+)”\s*\|\s*(.+)$',oq)
    if m: q,src=m.group(1),m.group(2).strip()
    secs=[]
    for m in re.finditer(r'^### (\d+\.\d+)\s+(.+)$\n((?:(?!^### |^## ).*\n?)*)',t.split('## Fates')[0],re.M):
        b=m.group(3); ar=field(b,'Arrives at'); w=re.match(r'([^(]+?)\s*\(',ar); word=(w.group(1) if w else ar).strip(' `*"')
        st=field(b,'State'); s0=st.split(':')[0].split()[0].lower().strip('.,;') if st else ''
        an=field(b,'Analogy'); am=re.match(r'"(.+)"\s*\|\s*(.+)$',an)
        srcs=[x.strip() for x in re.split(r';\s*|,\s+(?=[\w./-]+/)',field(b,'Sources')) if x.strip()]
        secs.append({'a':m.group(1),'h':m.group(2).strip(),'asks':field(b,'Asks'),'sit':field(b,'Situation'),'str':field(b,'Structure'),'arr':ar,'word':'' if word.lower().startswith('none') else word,'kind':field(b,'Kind'),'held':field(b,'Held by') or field(b,'Derived from'),'ideas':len(re.findall(r'b\d\d-\d{3}',field(b,'Ideas'))),'gaps':field(b,'Gaps'),'src':[[x,link(x)] for x in srcs[:4]],'an':(am.group(1) if am else ('' if an.lower().startswith('none') else an)),'anl':link(am.group(2)) if am else None,'state':('na' if st.lower().startswith('not a behaviour') else s0 if s0 in('built','planned','part') else 'part'),'statet':st,'links':field(b,'Links'),'leans':[[w.strip(),a] for w,a in re.findall(r'([^;()]+?) \((\d+\.\d+)\)',field(b,'Leans on'))]})
    fb=t.split('## Fates')[1].split('## Entries')[0] if '## Fates' in t else ''
    own,rec=(fb.split('## Received')+[''])[:2]
    c=collections.Counter(m.group(1) for m in re.finditer(r'^`?b\d\d-\d{3}`?\s+(placed|merged|moved|out)\b',own,re.M))
    r=collections.Counter(m.group(1) for m in re.finditer(r'^`?b\d\d-\d{3}`?\s+(placed|merged|out|returned)\b',rec,re.M))
    ents=[]
    if '## Entries' in t:
        for l in t.split('## Entries')[1].split('## Disagreements')[0].split('\n'):
            p=[x.strip() for x in l.strip('- ').split('|')]
            if len(p)>=4 and not p[0].startswith('<'): ents.append({'w':re.sub(r'[`*]','',p[0]),'s':p[1].split()[0].lower(),'a':p[2],'m':p[3]})
    doubts=[re.sub(r'^\s*[-*]\s*','',x).strip() for x in re.split(r'\n(?=[-*] )',t.split('## Disagreements and doubts')[1].strip())] if '## Disagreements and doubts' in t else []
    books.append({'n':n,'title':title,'poles':field(head,'Poles'),'q':field(head,'Question'),'quote':q,'quotesrc':src,'quotelink':link(src) if src else None,'after':field(head,'After reading'),'uses':field(head,'Uses words from'),'parts':field(head,'Parts'),'secs':secs,'fates':dict(c),'rec':dict(r),'ents':ents,'doubts':[d for d in doubts if d][:40]})
    print(n,title,len(secs),'sections',len(ents),'entries',dict(c),dict(r),'| quote linked' if books[-1]['quotelink'] else '| quote: '+oq[:50])
json.dump(books,open('site/books.json','w'),ensure_ascii=False)
tot=collections.Counter()
for b in books: tot.update(b['fates'])
print('books',len(books),'sections',sum(len(b['secs']) for b in books),'entries',sum(len(b['ents']) for b in books),dict(tot),'| states',dict(collections.Counter(s['state'] for b in books for s in b['secs'])),'| size',os.path.getsize('site/books.json'))
