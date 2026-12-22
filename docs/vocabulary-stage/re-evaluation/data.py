# Builds the evidence for re-evaluating the whole vocabulary: every word, its present definition, and how often it is used in three places.
import json,re,glob,os,collections
G=json.load(open('glossary.json'))
words={}
for e in G:
    w=e['term'].lower()
    words[w]={'word':e['term'],'where':'GLOSSARY.md line %d (%s form)'%(e['line'],e['form']),'definition':e['definition'],'avoid':'; '.join(e['fields'].get('Avoid',[])),'incode':'; '.join(e['fields'].get('In code',[])),'isa':'; '.join(e['fields'].get('Is a',[])),'outline':''}
for f in sorted(glob.glob('/tmp/claude-0/s/394193438995/scratchpad/outlines/out/[0-9][0-9]-*.md')):
    b=int(os.path.basename(f)[:2]); t=open(f).read()
    for l in t.split('## Entries')[1].split('## Disagreements')[0].split('\n'):
        p=[x.strip() for x in l.strip('- ').split('|')]
        if len(p)>=4 and p[0] and not p[0].startswith('<'):
            w=re.sub(r'[`*"]','',p[0]).lower()
            x=words.setdefault(w,{'word':re.sub(r'[`*"]','',p[0]),'where':'','definition':'','avoid':'','incode':'','isa':'','outline':''})
            x['outline']=f"Book {b}, section {p[2]}, {p[1].split()[0]}: {p[3]}"
print('words',len(words),'| in the glossary today',sum(1 for x in words.values() if x['where']),'| only in outlines',sum(1 for x in words.values() if not x['where']),'| glossary words no outline defines',sum(1 for x in words.values() if x['where'] and not x['outline']))
pats={w:re.compile(r'(?<![\w-])'+re.escape(w).replace(r'\ ',r'[\s_-]+')+r'(?:s|es)?(?![\w-])',re.I) for w in words}
def walk(root,exts,skip):
    for dp,dn,fn in os.walk(root):
        dn[:]=[d for d in dn if d not in('node_modules','.git','.next','dist','build','coverage','.vercel','__pycache__','.venv','venv')]
        if any(s in dp for s in skip): dn[:]=[]; continue
        for n in fn:
            if n.endswith(exts):
                p=os.path.join(dp,n)
                try:
                    if os.path.getsize(p)<1_500_000: yield p
                except OSError: pass
C={'Karant':('/home/user/awannaphasch2016/karant',('.md','.yaml','.yml','.txt','.jsonl'),[]),'SS Automation':('/home/user/awannaphasch2016/ss-automation',('.md','.yaml','.yml','.txt','.jsonl'),[]),'Org Brain product and documents':('/home/user/org-brain',('.md','.mjs','.js','.ts','.tsx','.sql'),['/docs/vocabulary-stage','/books','/research','/tests/fixtures','/.claude','/projects','/generated','/fixtures','/evals','/.eve','/.output','/.vercel'])}
cnt={k:collections.Counter() for k in C}; files={k:collections.Counter() for k in C}; nf={}
for k,(root,exts,skip) in C.items():
    n=0
    for p in walk(root,exts,skip):
        if p.endswith('/GLOSSARY.md') and k.startswith('Org'): continue
        try: t=open(p,errors='ignore').read()
        except Exception: continue
        n+=1; low=t.lower()
        for w,pt in pats.items():
            if w.split()[0][:4] not in low: continue
            c=len(pt.findall(t))
            if c: cnt[k][w]+=c; files[k][w]+=1
    nf[k]=n
L=json.load(open('/tmp/claude-0/s/394193438995/scratchpad/outlines/leans.json'))['used']
for w,x in words.items():
    x['uses']={k:[cnt[k][w],files[k][w]] for k in C}; x['sections']=L.get(w,0)
json.dump({'files':nf,'words':words},open('data.json','w'),ensure_ascii=False)
print('files read',nf)
tot=lambda x:sum(v[0] for v in x['uses'].values())
rows=sorted(words.values(),key=lambda x:-tot(x))
print('most used:',[(x['word'],tot(x)) for x in rows[:14]])
print('never used outside the outlines:',sum(1 for x in rows if tot(x)==0),'| used fewer than 10 times in all three:',sum(1 for x in rows if tot(x)<10))
print('glossary words used fewer than 10 times in the product:',[x['word'] for x in rows if x['where'] and x['uses']['Org Brain product and documents'][0]<10][:30])
