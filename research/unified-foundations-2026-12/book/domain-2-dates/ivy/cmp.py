import json,re,sys
d='/tmp/claude-0/s/439873550588/scratchpad/'
mine={}
for l in open(d+'d2/v1/expected-full.txt'):
    m=re.match(r'^(\d+): ?(.*)$',l.strip())
    if m: mine[int(m[1])]=tuple(x.strip() for x in m[2].split(',') if x.strip())
hugo={}
for l in open(d+'d2s/pipeline/dates-2027.txt'):
    m=re.match(r'^(\d+)([a-z]): ?(.*)$',l.rstrip())
    if m:
        v=m[3].strip()
        hugo.setdefault(int(m[1]),{})[m[2]]=None if v.startswith('(') else tuple(v.split())
ctl=[json.load(open(d+f'd2s/control/control-{i}.json')) for i in (1,2,3)]
for p in range(1,31):
    h=hugo.get(p,{}); me=mine.get(p)
    match=[k for k,v in h.items() if v==me]
    cs=[tuple(c[str(p)]['dates']) for c in ctl]
    cm=['=me' if c==me else ('=h'+''.join(k for k,v in h.items() if v==c) if any(v==c for v in h.values()) else 'other') for c in cs]
    notes=sum(1 for c in ctl if c[str(p)]['note'].strip())
    print(f"{p:2} hugo:{''.join(sorted(h)) or '-':4} me==hugo:{','.join(match) or 'NONE':4} ctl:{' '.join(cm):24} notes:{notes}")
