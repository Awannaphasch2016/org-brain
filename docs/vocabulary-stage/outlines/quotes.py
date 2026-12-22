# Checks every quotation in the outlines (opening quotes and analogies) against the file and line it cites.
import re,glob,os,io,sys,contextlib,collections,json
sys.path.insert(0,'/tmp/claude-0/s/394193438995/scratchpad/fullread')
with contextlib.redirect_stdout(io.StringIO()):
    import collate
ROOT={'karant/':'/home/user/awannaphasch2016/karant/','ss-automation/':'/home/user/awannaphasch2016/ss-automation/','agent-kernel-mcp/':'/home/user/awannaphasch2016/agent-kernel-mcp/','org-brain/':'/home/user/org-brain/'}
def full(ref):
    ref=ref.strip().strip('`').replace('/home/user/awannaphasch2016/','').replace('/home/user/','')
    for k,v in ROOT.items():
        if ref.startswith(k): return v+ref[len(k):]
    return ref
res=collections.Counter(); bad=[]
for f in sorted(glob.glob('out/[0-9][0-9]-*.md')):
    t=open(f).read().split('## Fates')[0]; cur=''
    for l in t.split('\n'):
        m=re.match(r'### (\d+\.\d+)',l)
        if m: cur=m.group(1)
        m=re.match(r'- (Opening quote|Analogy): ["“](.+)["”]\s*\|\s*(.+)$',l)
        if not m: continue
        kind,q,ref=m.groups(); ref=ref.split(';')[0].split(' (')[0].strip()
        v=collate.verify(q,full(ref))
        res[v]+=1
        if v not in('ok',): bad.append((os.path.basename(f)[:2],cur or 'opening',kind,v,q[:70],ref[:80]))
print(dict(res))
for b in bad: print(b)
json.dump(bad,open('quotes-bad.json','w'))
