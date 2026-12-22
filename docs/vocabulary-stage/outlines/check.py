import re,sys,glob,os,json,collections
IN='/tmp/claude-0/s/394193438995/scratchpad/outlines/in'; OUT='/tmp/claude-0/s/394193438995/scratchpad/outlines/out'
LAB=['Asks','Situation','Structure','Arrives at','Ideas','Gaps','Sources','Analogy','State','Links']
tot=collections.Counter(); rtot=collections.Counter(); res={}
PASS2='--pass2' in sys.argv
EXPECT=collections.defaultdict(set)
if PASS2:
    for b,xs in json.load(open('/tmp/claude-0/s/394193438995/scratchpad/outlines/moved-pass1.json')).items(): EXPECT[int(b)]=set(xs)
for f in sorted(glob.glob(IN+'/[0-9][0-9]-*.md')):
    name=os.path.basename(f); o=f'{OUT}/{name}'
    ids=re.findall(r'^- (b\d\d-\d{3}) \|',open(f).read(),re.M)
    if not os.path.exists(o): print(name,'MISSING'); continue
    t=open(o).read(); prob=[]
    for h in ('Poles','Question','Opening quote','After reading','Uses words from'):
        if not re.search(rf'^- {h}: \S',t,re.M): prob.append('no '+h)
    secs=re.split(r'^### ',t.split('## Fates')[0],flags=re.M)[1:]
    addr=set()
    for s in secs:
        m=re.match(r'(\d+\.\d+)\s+(.+)',s)
        if not m: prob.append('bad heading: '+s[:40]); continue
        addr.add(m.group(1))
        for l in LAB:
            if not re.search(rf'^- {l}: \S',s,re.M): prob.append(f'{m.group(1)} no {l}')
    fb=t.split('## Fates')[1].split('## Entries')[0] if '## Fates' in t and '## Entries' in t else ''
    rb=''
    if '## Received' in fb: fb,rb=fb.split('## Received',1)
    exp=EXPECT.get(int(name[:2]),set()); got={}
    for m in re.finditer(r'^`?(b\d\d-\d{3})`?\s+(placed|merged|out|returned)\b\s*:?\s*(.*)$',rb,re.M): got[m.group(1)]=(m.group(2),m.group(3).strip(' `'))
    if PASS2:
        if '## Received' not in t: prob.append('no Received block')
        if set(got)!=exp: prob.append(f'received: {len(exp-set(got))} missing {sorted(exp-set(got))[:4]}, {len(set(got)-exp)} unexpected')
        for i,(k,v) in got.items():
            if k=='placed' and v.split()[0].rstrip('.,;') not in addr: prob.append(f'{i} received, placed at missing {v[:12]}')
        rtot.update(k for k,_ in got.values())
    fates={}
    for m in re.finditer(r'^`?(b\d\d-\d{3})`?\s+(placed|merged|moved|out)\b\s*(.*)$',fb,re.M):
        if m.group(1) in fates: prob.append('twice '+m.group(1))
        fates[m.group(1)]=(m.group(2),m.group(3).strip(' `'))
    miss=[i for i in ids if i not in fates]; extra=[i for i in fates if i not in ids]
    if miss: prob.append(f'{len(miss)} ids without a fate: {miss[:5]}')
    if extra: prob.append(f'{len(extra)} unknown ids: {extra[:5]}')
    for i,(k,v) in fates.items():
        if k=='placed' and v.split()[0].rstrip('.,;') not in addr: prob.append(f'{i} placed at missing {v[:12]}')
        if k=='merged' and v.split()[0].rstrip('.,;') not in fates: prob.append(f'{i} merged into unknown {v[:12]}')
    c=collections.Counter(k for k,_ in fates.values()); tot.update(c)
    ents=[l for l in t.split('## Entries')[1].split('## Disagreements')[0].split('\n') if '|' in l] if '## Entries' in t else []
    res[name]={'ideas':len(ids),'sections':len(secs),**c,'entries':len(ents),'problems':prob}
    print(f"{name}: {len(ids)} ideas, {len(secs)} sections, {dict(c)}, {len(ents)} entries, {'OK' if not prob else str(len(prob))+' problems: '+'; '.join(prob[:6])}")
print('TOTAL',dict(tot),'| received',dict(rtot))
json.dump(res,open('/tmp/claude-0/s/394193438995/scratchpad/outlines/check.json','w'),indent=1)
