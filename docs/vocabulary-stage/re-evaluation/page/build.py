# Turns the two evaluations and the use counts into the data for the owner's findings page.
import json,re
R='/tmp/claude-0/s/394193438995/scratchpad/reeval/'
D=json.load(open(R+'data.json'))['words']; C=json.load(open(R+'compared.json')); A,B=C['A'],C['B']
def clean(s,k): return re.sub(r'^'+k+r':\s*','',s,flags=re.I).strip()
def ev(r): return {'act':r['action'],'cls':r['cls'],'narrower':clean(r['narrower'],'narrower'),'one':clean(r['one'],'one meaning'),'level':clean(r['level'],'level'),'redef':clean(r['redef'],'redefines'),'meaning':'' if r['meaning'].strip() in('-','') else r['meaning'],'sure':clean(r['sure'],'sure')}
BL=json.load(open(R+'blind-result.json')); BM={r[0]:r[3] for r in BL['rows']}; BR=BL['zoe_reading']
S2=json.load(open(R+'step2.json'))
out=[]
for w in sorted(D):
    x=D[w]; a,b=A[w],B[w]; u=x['uses']
    agreed=a['cls']==b['cls']
    out.append({'id':re.sub(r'[^a-z0-9]+','-',w).strip('-'),'w':x['word'],'today':bool(x['where']),'where':x['where'],'def':re.sub(r'\[([^\]]+)\](?:\[[^\]]*\])?',r'\1',x['definition'] or ''),'outline':x['outline'],'avoid':x['avoid'],'incode':x['incode'],
      'k':u['Karant'],'s':u['SS Automation'],'o':u['Org Brain product and documents'],'often':C['often1'][w],'oftenOB':C['often2'][w],
      'A':ev(a),'B':ev(b),'blind':BM.get(w,''),'rely':S2.get(w),'blindread':BR.get(w,''),'agreed':agreed,'cls':a['cls'] if agreed else 'contested','same':a['a0']==b['a0'],'act':a['a0'] if a['a0']==b['a0'] else ''})
json.dump(out,open('site/words.json','w'),ensure_ascii=False)
import collections
print(len(out),collections.Counter(o['cls'] for o in out),'| today',sum(o['today'] for o in out),collections.Counter(o['cls'] for o in out if o['today']))
