# For every section: which dictionary words it uses that are defined in another section. Writes a "Leans on" line into each outline.
import re,glob,os,json,collections
files=sorted(glob.glob('out/[0-9][0-9]-*.md'))
ents={}
for f in files:
    b=int(os.path.basename(f)[:2]); t=open(f).read()
    for l in t.split('## Entries')[1].split('## Disagreements')[0].split('\n'):
        p=[x.strip() for x in l.strip('- ').split('|')]
        if len(p)>=3 and p[0] and not p[0].startswith('<'):
            a=re.findall(r'\d+\.\d+',p[2]); ents[re.sub(r'[`*"]','',p[0]).lower()]=(b,a[0] if a else '')
pat={w:re.compile(r'(?<![\w-])'+re.escape(w)+r'(?:s|es)?(?![\w-])',re.I) for w in ents}
used=collections.Counter(); early=[]; out={}
for f in files:
    b=int(os.path.basename(f)[:2]); t=open(f).read(); head,rest=t.split('## Fates',1)
    def repl(m):
        addr=m.group(1); body=m.group(0)
        body=re.sub(r'^- Leans on: .*\n','',body,flags=re.M)
        txt=' '.join(re.findall(r'^- (?:Asks|Situation|Structure): (.*)$',body,re.M))+' '+m.group(2)
        ls=[]
        for w,(wb,wa) in ents.items():
            if wa==addr: continue
            if pat[w].search(txt):
                ls.append((wb,wa,w)); used[w]+=1
                if wb>b: early.append((addr,w,wa))
        ls.sort(key=lambda x:(x[0],[int(y) for y in x[1].split('.')] if x[1] else [0]))
        line='- Leans on: '+('; '.join(f'{w} ({a})' for _,a,w in ls) if ls else 'none')+'\n'
        out[addr]=[(w,a,wb>b) for wb,a,w in ls]
        return re.sub(r'(^- Links: .*\n)',lambda mm: mm.group(1)+line,body,count=1,flags=re.M) if re.search(r'^- Links: ',body,re.M) else body.rstrip('\n')+'\n'+line+'\n'
    head=re.sub(r'^### (\d+\.\d+)\s+(.+)\n(?:(?!^### |^## ).*\n?)*',repl,head,flags=re.M)
    open(f,'w').write(head+'## Fates'+rest)
json.dump({'leans':out,'used':used,'early':early},open('leans.json','w'))
n=sum(len(v) for v in out.values())
print('sections',len(out),'| leans-on links',n,'| sections leaning on nothing',sum(1 for v in out.values() if not v),'| uses of a word defined in a later book',len(early),'in',len({e[0] for e in early}),'sections')
c=collections.Counter(w for _,w,_ in early); print('most often used early:',c.most_common(14))
print('entries no other section uses:',sum(1 for w in ents if used[w]==0),'of',len(ents))
