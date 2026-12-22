import re,json,glob,os
rows={(r['book'],r['word']):r for r in json.load(open('pass3-demotions.json'))}
files={int(os.path.basename(f)[:2]):f for f in glob.glob('out/[0-9][0-9]-*.md')}
text={b:open(f).read() for b,f in files.items()}
def setarr(b,addr,fn):
    t=text[b]; i=t.find(f'### {addr} ')
    if i<0: return 'nosec'
    j=t.find('\n### ',i+5); k=t.find('\n## ',i+5); e=min(x for x in (j,k,len(t)) if x>0)
    sec=t[i:e]; m=re.search(r'^- Arrives at: (.*)$',sec,re.M)
    new=fn(m.group(1))
    if new is None: return 'kept'
    text[b]=t[:i]+sec.replace(m.group(0),'- Arrives at: '+new)+t[e:]; return 'set'
stat={'RESTORE':0,'LINK':0,'LINK-later':0,'CUT':0,'kept':0,'bad':0}
for l in open('pass3-decisions.md'):
    p=[x.strip() for x in l.split(' | ')]
    if len(p)<5 or not re.match(r'Book \d+',p[1]): continue
    w,b,addr,act=p[0].lower(),int(p[1].split()[1]),p[2],p[3]
    r=rows.get((b,w))
    if not r: stat['bad']+=1; print('no row',w,b); continue
    if act=='RESTORE':
        res=setarr(b,addr,lambda cur: r['pass1_arrives'] if cur.lower().startswith('none') else None)
        t=text[b]; i=t.index('## Disagreements'); line=r['pass1_line'].rstrip()
        text[b]=t[:i].rstrip('\n')+'\n'+line+'\n\n'+t[i:]
        stat['RESTORE']+=1
    elif act.startswith('LINK'):
        m=re.match(r'LINK (.+?) (\d+\.\d+)$',act)
        if not m: stat['bad']+=1; print('bad link',l[:80]); continue
        tw,ta=m.group(1),m.group(2); later=int(ta.split('.')[0])>b
        form=(f'none (said in plain words; the word for it is {tw}, defined later at {ta})' if later else f'none (links to {tw}, {ta})')
        res=setarr(b,addr,lambda cur: form if cur.lower().startswith('none') else None)
        stat['LINK-later' if later else 'LINK']+=1
        if res!='set': stat['kept']+=1
    else: stat['CUT']+=1
for b,f in files.items(): open(f,'w').write(text[b])
print(stat)
