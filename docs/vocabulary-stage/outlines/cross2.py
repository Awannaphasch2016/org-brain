import re,glob,os,json,collections
ents=collections.defaultdict(list); byaddr={}; links=[]; secs={}; plain=0; rec=collections.Counter(); ret=[]
for f in sorted(glob.glob('out/[0-9][0-9]-*.md')):
    b=int(os.path.basename(f)[:2]); t=open(f).read()
    for l in t.split('## Entries')[1].split('## Disagreements')[0].split('\n'):
        p=[x.strip() for x in l.strip('- ').split('|')]
        if len(p)>=3 and p[0] and not p[0].startswith('<'):
            w=re.sub(r'[`*"]','',p[0]).lower(); ents[w].append((b,p[1].split()[0].lower(),p[2])); 
            for a in re.findall(r'\d+\.\d+',p[2]): byaddr.setdefault(a,set()).add(w)
    for m in re.finditer(r'^### (\d+\.\d+)\s+(.+)$\n((?:(?!^### |^## ).*\n?)*)',t.split('## Fates')[0],re.M):
        a=re.search(r'^- Arrives at: (.*)$',m.group(3),re.M); ar=a.group(1) if a else ''
        secs[m.group(1)]=m.group(2)
        if 'plain words' in ar: plain+=1
        lm=re.search(r'links to ([^,)]+),\s*(\d+\.\d+)',ar)
        if lm: links.append((m.group(1),lm.group(1).strip(' `"').lower(),lm.group(2)))
    fb=t.split('## Fates')[1].split('## Entries')[0]
    if '## Received' in fb:
        for m in re.finditer(r'^`?(b\d\d-\d{3})`?\s+(placed|merged|out|returned)\b\s*:?\s*(.*)$',fb.split('## Received')[1],re.M):
            rec[m.group(2)]+=1
            if m.group(2)=='returned': ret.append((b,m.group(1),m.group(3)[:80]))
print('sections',len(secs),'| entries',sum(len(v) for v in ents.values()),'distinct',len(ents),'| status',dict(collections.Counter(e[1] for v in ents.values() for e in v)),'| said in plain words',plain)
print('received',dict(rec),'returned',ret)
dup={k:v for k,v in ents.items() if len({e[0] for e in v})>1}
print('still claimed by two books:',{k:[(e[0],e[2]) for e in v] for k,v in dup.items()})
dang=[(a,w,t) for a,w,t in links if t not in secs or w not in byaddr.get(t,set())]
print('links to a word:',len(links),'| dangling:',len(dang))
for a,w,t in dang: print('  ',a,'links to',repr(w),'at',t,'| entries at',t,':',sorted(byaddr.get(t,[])) or 'none','|',secs.get(t,'NO SUCH SECTION')[:60])
json.dump({'dangling':dang,'ents':{k:v for k,v in ents.items()}},open('cross2.json','w'))
