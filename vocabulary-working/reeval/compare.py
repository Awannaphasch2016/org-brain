# Compares the two independent evaluations by the rules in COMPARISON-RULES.md.
import re,json,collections,sys
D=json.load(open('data.json'))['words']
CLS={'keep':'as it is','refine':'changed wording','generalize':'changed wording','redefine':'changed wording','rename':'changed wording','merge':'reorganized','split':'reorganized','drop':'no entry'}
def load(f):
    R={}
    for l in open(f):
        if l.startswith('## '): break
        p=[x.strip() for x in l.strip().lstrip('- ').split(' | ')]
        if len(p)<8: continue
        w=re.sub(r'[`*"]','',p[0]).lower()
        if w not in D: continue
        act=p[1].lower().strip('`'); a0=act.split()[0]
        if a0 not in CLS: continue
        g=lambda k:next((x for x in p[2:] if x.lower().startswith(k)),'')
        R[w]={'action':act,'a0':a0,'cls':CLS[a0],'often':g('often'),'narrower':g('narrower'),'one':g('one meaning'),'level':g('level'),'redef':g('redefines'),'meaning':p[-2] if len(p)>=9 else '','sure':p[-1]}
    return R
A=load('eval-A.md'); B=load('eval-B.md')
miss=[w for w in D if w not in A or w not in B]
both=[w for w in D if w in A and w in B]
print('words',len(D),'| A has',len(A),'| B has',len(B),'| in both',len(both),'| missing from one:',miss[:8])
ex=sum(A[w]['a0']==B[w]['a0'] for w in both); cl=sum(A[w]['cls']==B[w]['cls'] for w in both)
ca=collections.Counter(A[w]['cls'] for w in both); cb=collections.Counter(B[w]['cls'] for w in both); n=len(both)
pe=sum(ca[k]*cb[k] for k in set(CLS.values()))/(n*n) if n else 0; po=cl/n if n else 0
print(f'same action {ex} of {n} | same class {cl} of {n} | agreement beyond chance (kappa) {(po-pe)/(1-pe):.2f}' if n else 'none')
print('A classes',dict(ca)); print('B classes',dict(cb))
print('A actions',dict(collections.Counter(A[w]['a0'] for w in both))); print('B actions',dict(collections.Counter(B[w]['a0'] for w in both)))
def often(x,ivy=False):
    u=x['uses']; ob=u['Org Brain product and documents']; code=bool(re.search(r'`[^`]+`',x['incode'] or ''))
    if ivy: return ob[0]>=20 or ob[1]>=5 or code
    return sum(v[0] for v in u.values())>=20 or any(v[1]>=5 for v in u.values()) or code
o1={w:often(D[w]) for w in D}; o2={w:often(D[w],True) for w in D}
print('used often, as briefed:',sum(o1.values()),'of',len(D),'| by Org Brain alone:',sum(o2.values()))
for nm,R in (('A',A),('B',B)):
    mm=[w for w in both if R[w]['often'].lower().replace('often:','').strip().startswith('yes')!=o1[w]]
    print(f'evaluator {nm}: often field differs from the script on {len(mm)}:',mm[:12])
KEY={'entity':lambda r:r['a0']=='generalize' or 'too specific' in r['level'].lower(),'baseline':lambda r:r['a0']!='split' and 'yes' in r['one'].lower()[:22],'threshold':lambda r:r['a0']!='split' and 'yes' in r['one'].lower()[:22],'drift':lambda r:r['a0']!='split' and 'yes' in r['one'].lower()[:22],'delivery':lambda r:r['a0']!='split' and 'yes' in r['one'].lower()[:22],'experience':lambda r:r['a0']!='drop','self':lambda r:r['a0']!='drop','fact':lambda r:r['a0']!='drop' and 'yes' in r['narrower'].lower()[:16]}
for nm,R in (('A',A),('B',B)):
    res={k:(f(R[k]) if k in R else None) for k,f in KEY.items()}
    print(f'evaluator {nm} against the key: {sum(1 for v in res.values() if v)} of 8 |',{k:(R[k]['action'] if k in R else 'absent') for k,v in res.items() if not v})
cont=[w for w in both if A[w]['cls']!=B[w]['cls']]
agree=collections.Counter(A[w]['cls'] for w in both if A[w]['cls']==B[w]['cls'])
print('agreed classes',dict(agree),'| contested',len(cont))
gl=[w for w in both if D[w]['where']]
print('words in the glossary today:',len(gl),'| both say keep as it is:',sum(1 for w in gl if A[w]['a0']==B[w]['a0']=='keep'),'| both say no entry:',sum(1 for w in gl if A[w]['cls']==B[w]['cls']=='no entry'),'| both say change:',sum(1 for w in gl if A[w]['cls']==B[w]['cls'] and A[w]['cls'] in('changed wording','reorganized')),'| contested:',sum(1 for w in gl if A[w]['cls']!=B[w]['cls']))
json.dump({'A':A,'B':B,'often1':o1,'often2':o2,'contested':cont},open('compared.json','w'),ensure_ascii=False)
