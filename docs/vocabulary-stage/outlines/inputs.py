# Builds one input file per book for the outline writers: ideas with stable ids, gaps, owner-theme notes.
import sys,re,json,collections,io,contextlib
sys.path.insert(0,'/tmp/claude-0/s/394193438995/scratchpad/fullread')
with contextlib.redirect_stdout(io.StringIO()):
    import collate
BOOKS=[(0,'Meaning and language','reading | writing'),(1,'Identity and record','the one who acts | what is written about it'),(2,'Knowing','note | knowledge; fact | truth'),(3,'Law and governing','the rule | the ruler'),(4,'Work','the one who asks | the one who does'),(5,'Infrastructure','the thing kept | where it is kept'),(6,'Communication','signal | protocol'),(7,'The product','what is promised | what is delivered'),(8,'Measuring it','reading | claim'),(9,'The algebra','the general statement | the concrete case'),(10,'Value and cost','what it is worth | what it takes'),(11,'Thinking and behaviour','what goes on inside | what is seen from outside'),(12,'Mechanism and enforcement','the rule as written | what makes it hold'),(13,'Experience and mortality','what was lived through | what ends'),(14,'Patterns','the problem that recurs | the answer that worked'),(15,'The manual','the question in hand | the route to its answer'),(16,'Body, mind and soul','what can change | what cannot')]
MAP={'0 Meaning and language':0,'1 Identity and record':1,'2 Knowing':2,'3 Law and governing':3,'4 Work':4,'5 Infrastructure':5,'6 Communication':6,'7 The product':7,'8 Measuring it':8,'9 The algebra':9,'Value and cost':10,'Thinking':11,'Mechanism and enforcement':12,'Time and mortality':13,'Patterns':14,'The manual':15,'Closing: body, mind and soul':16,'Unplaced: Tools':5,'Unplaced: Citing':0,'Unplaced: Finding':0,'Unplaced: Writing':0,'Unplaced: All books':0,'Unplaced: Reality':2,'Unplaced: Books 2, 3, 9':2,'Unplaced: Decision circuits':15,'Data flow (database stage)':'df'}
GAPKEY={0:r'book 0|entry-form|citation scheme|all books|writing half',1:r'book 1\b',2:r'book 2|books 2',3:r'book 3',4:r'book 4',5:r'book 5|agent bus',6:r'book 6|books 2 and 6',7:r'book 7',8:r'book 8',9:r'book 9',10:r'cost',11:r'thinking book',12:r'enforcement book|rule record',13:r'time book',14:r'patterns book',15:r'manual',16:r'closing book'}
THEME={0:['analog','read','interactive','visual'],2:['reality','journal'],5:['tool'],6:['protocol'],9:['abstraction'],10:['cost','pace'],11:['behavio','conscious'],13:['experience','mortal','life'],14:['pattern'],15:['decision circuit','jev'],16:['conscious']}
SECRET=['2025-12-30-fund-data-etl-bangkok-timezone-migration.md','2026-01-04-langfuse-keys-copied-to-dev-local.md','2026-01-03-precompute-running-at-533am.md','2026-01-03-pdf-generation-works.md','docs/AWS_OPERATIONS.md','architecture-2025-12-25-dev-local-vs-local-dev.md','2026-01-03-linebot-returns-default-error-for-today.md']
def full(ref,sid):
    m=re.match(r'\s*`?([^:`\s]+)`?:(\d+(?:\s*[-–]\s*\d+)?)',ref.strip())
    if not m: return ref
    p=collate.resolve(m.group(1),sid)
    return (p.replace('/home/user/awannaphasch2016/','').replace('/home/user/','') if p else m.group(1)+' (path not resolved; reader '+sid+')')+':'+m.group(2)
gaps=json.load(open('/tmp/claude-0/s/394193438995/scratchpad/gaps/merged.json'))['gaps']
byb=collections.defaultdict(list)
for i in collate.ideas: byb[MAP[i['book']]].append(i)
index={}
for key,xs in byb.items():
    pre='df' if key=='df' else 'b%02d'%key
    for n,x in enumerate(xs,1):
        x['id']='%s-%03d'%(pre,n); x['full']=full(x['ref'],x['slice'])
        x['secret']=any(s in x['full'] for s in SECRET)
        index[x['id']]={k:x[k] for k in ('id','idea','quote','full','v','slice')}
json.dump(index,open('ideas-index.json','w'),ensure_ascii=False,indent=0)
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
for n,title,poles in BOOKS:
    xs=byb[n]
    L=[f'# Outline input: Book {n}. {title}','',f'Poles proposed: {poles}','',f'## Ideas ({len(xs)})','','Each line: id | idea | the source\'s words | repository path:line | quote check (ok = found at that line by script; ok-elsewhere = in the file at another line; other = not confirmed).','']
    for x in xs:
        warn=' | DO NOT QUOTE: this file holds a plain-text secret' if x['secret'] else ''
        L.append(f"- {x['id']} | {x['idea']} | \"{x['quote']}\" | {x['full']} | {x['v']}{warn}")
    gs=[g for g in gaps if re.search(GAPKEY[n],g['where'].lower()) or (n==10 and g['id'][0]=='M') or (n==11 and g['id'][0]=='G')]
    L+=['',f'## Gaps from the merged list that name this book ({len(gs)})','','Each line: gap id | the idea | Org Brain today | the agreed fill | source.','']
    for g in gs: L.append(f"- {g['id']} | {g['idea']} | Today: {g['ob']} | Fill: {g['fill']} | Source: {g['src']}")
    ts=[t for t in collate.themes if any(k in t['theme'] for k in THEME.get(n,[]))]
    if ts:
        L+=['',f'## What the readers noted on the owner\'s own subjects for this book ({len(ts)})','']
        for t in ts: L.append(f"- [{t['theme']}; reader {t['slice']}] {t['text']}")
    open(f'in/{n:02d}-{slug(title)}.md','w').write('\n'.join(L))
    print(n,title,len(xs),'ideas',len(gs),'gaps',len(ts),'theme notes')
df=byb['df']
open('in/df-data-flow.md','w').write('\n'.join(['# Parked for the database phase: data flow',''] + [f"- {x['id']} | {x['idea']} | \"{x['quote']}\" | {x['full']} | {x['v']}" for x in df]))
print('df',len(df),'| total',sum(len(v) for v in byb.values()),'| unresolved paths',sum(1 for v in index.values() if 'not resolved' in v['full']))
