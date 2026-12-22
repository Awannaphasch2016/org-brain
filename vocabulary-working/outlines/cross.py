import re,glob,os,json,collections
OUT='/tmp/claude-0/s/394193438995/scratchpad/outlines/out'
idx=json.load(open('/tmp/claude-0/s/394193438995/scratchpad/outlines/ideas-index.json'))
moved=collections.defaultdict(list); ents=collections.defaultdict(list); secs={}; bad=[]
for f in sorted(glob.glob(OUT+'/[0-9][0-9]-*.md')):
    b=int(os.path.basename(f)[:2]); t=open(f).read()
    fb=t.split('## Fates')[1].split('## Entries')[0]
    for m in re.finditer(r'^`?(b\d\d-\d{3})`?\s+moved\s+(?:Book\s+)?(\d+|df)\b[:\s]*(.*)$',fb,re.M):
        moved[m.group(2)].append((m.group(1),m.group(3).strip()))
    for m in re.finditer(r'^`?(b\d\d-\d{3})`?\s+moved\s+(?!(?:Book\s+)?(?:\d+|df)\b)(.*)$',fb,re.M): bad.append((b,m.group(0)[:80]))
    eb=t.split('## Entries')[1].split('## Disagreements')[0]
    for l in eb.split('\n'):
        p=[x.strip() for x in l.strip('- ').split('|')]
        if len(p)>=3 and p[0] and not p[0].startswith('<'): ents[re.sub(r'[`*]','',p[0]).lower()].append((b,p[1],p[2]))
    secs[b]=len(re.findall(r'^### ',t,re.M))
print('sections',sum(secs.values()),'| entries',sum(len(v) for v in ents.values()),'distinct',len(ents))
print('moved to:',{k:len(v) for k,v in sorted(moved.items(),key=lambda x:str(x[0]))},'| unparsed moved',len(bad),bad[:3])
st=collections.Counter(e[1].split()[0].lower() for v in ents.values() for e in v); print('entry status',dict(st))
dup={k:v for k,v in ents.items() if len({e[0] for e in v})>1}
print('words claimed by more than one book:',len(dup))
for k,v in sorted(dup.items()): print('  ',k,'|',', '.join(f"{e[0]}:{e[1].split()[0]}@{e[2]}" for e in v))
json.dump({'moved':moved,'dup':dup},open('/tmp/claude-0/s/394193438995/scratchpad/outlines/cross.json','w'),indent=0)
