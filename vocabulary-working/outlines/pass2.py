import re,glob,os,json,collections
idx=json.load(open('ideas-index.json'))
T={0:'Meaning and language',1:'Identity and record',2:'Knowing',3:'Law and governing',4:'Work',5:'Infrastructure',6:'Communication',7:'The product',8:'Measuring it',9:'The algebra',10:'Value and cost',11:'Thinking and behaviour',12:'Mechanism and enforcement',13:'Experience and mortality',14:'Patterns',15:'The manual',16:'Body, mind and soul'}
moved=collections.defaultdict(list); secs=[]; files={}
for f in sorted(glob.glob('out/[0-9][0-9]-*.md')):
    b=int(os.path.basename(f)[:2]); files[b]=os.path.basename(f); t=open(f).read()
    fb=t.split('## Fates')[1].split('## Entries')[0]
    for m in re.finditer(r'^`?(b\d\d-\d{3})`?\s+moved\s+(?:Book\s+)?(\d+)\b[:\s]*(.*)$',fb,re.M):
        moved[int(m.group(2))].append((m.group(1),b,m.group(3).strip()))
    for m in re.finditer(r'^### (\d+\.\d+)\s+(.+)$\n((?:- .*\n?)+)',t,re.M):
        a=re.search(r'^- Arrives at: (.*)$',m.group(3),re.M)
        secs.append((b,m.group(1),m.group(2).strip(),(a.group(1) if a else '')[:70]))
L=['# Every section of every book, first pass (addresses are now fixed)','']
for b in range(17):
    L+=['',f'## {b}. {T[b]}','']+[f'- {a} {h} | arrives at: {w}' for bb,a,h,w in secs if bb==b]
open('pass2/all-sections.md','w').write('\n'.join(L))
# word decisions: (word, defining book, other books, note)
SAME=[('account key',3,[5]),('age test',1,[13]),('fingerprint',1,[5]),('unknown',1,[2]),('hypothesis',2,[8]),('journal',2,[15]),('given',0,[9]),('event',1,[6]),('gate',3,[12]),('preference',3,[11]),('retirement trigger',3,[13]),('handoff',4,[6]),('handback',4,[6]),('ask',4,[6]),('request',4,[6]),('session',5,[13]),('lifetime',5,[13]),('body',5,[16]),('shared fate',12,[13]),('volatile fact',2,[13]),('refusal',3,[4]),('dependency',4,[5]),('self',1,[16]),('threshold',3,[8,11]),('drift',0,[2])]
DIFF={1:['"binding": Book 6 keeps this word (Karant defines it as a term: the one place that maps each step of a protocol to what carries it out). Your sense (one way an identity is met, with a grade of trust) needs another word: propose one in your Entries line and say under "Disagreements and doubts" what you considered. This goes to the owner as a conflict.'],
 6:['"delivery": Book 7 keeps this word for the accepted build handed over (Org Brain already uses it so). Your sense (the channel\'s own confirmation that a message arrived) takes the word "arrival" unless you find a better one in the sources; change the section and the Entries line. This goes to the owner as a conflict.','"binding" stays yours; Book 1 will take another word for its sense.'],
 7:['"delivery" stays yours; Book 6 will use "arrival" for a message that arrived.'],
 8:['"baseline": Book 3 keeps this word for an approved version frozen from the moment of approval (Org Brain\'s existing use). Your sense (the fixed earlier reading that later readings are compared with) takes the word "reference reading" unless you find a better one in the sources; change the section and the Entries line. This goes to the owner as a conflict.','"reading" is also a pole of Book 0 (reading | writing, the act of reading a text). Say in the section that defines your word how the two differ, and under "Disagreements and doubts" whether you would rather use another word (for example "measurement") for yours.'],
 3:['"baseline" stays yours; Book 8 will take another word for its sense.','"principal": the dictionary entry Identity (GLOSSARY.md line 335) lists "principal" under Avoid. Say under "Disagreements and doubts" what your book needs the word for and what would be lost without it; the owner rules.'],
 2:['"fact" and "note": the dictionary entry Statement lists both under Avoid today. Keep your narrow definitions, and set out under "Disagreements and doubts", in three lines each, what changes in the Statement entry of Book 1 if the owner allows them.']}
NOTE={'threshold':'Three books defined it for three uses (the count at which a decision counts; the line at which a score becomes a verdict; the level of sureness at which an act is taken). Under the owner\'s rule (two words become one unless a rule, record or check treats them differently) it is ONE entry: a level fixed beforehand at which a count, a score or a degree of sureness becomes a decision. Book 3 words it that generally; Books 8 and 11 link to it and describe their use.',
 'drift':'Two books defined it (a use of an avoided word; the growing difference between written knowledge and what is done). It is ONE entry, defined in Book 0 in the general sense: the difference that grows between what is written and what is said or done; a use of an avoided word is the case Book 0 meets, and Book 2 links to it for knowledge against practice.',
 'dependency':'One entry, defined in Book 4 in the general sense (something that must be there or be closed first for another thing to start or work); Book 5 links to it.',
 'refusal':'One entry, defined in Book 3 (a decision that says no, kept with its reason); Book 4 links to it and adds where the work goes next.',
 'request':'One entry, defined in Book 4 (the recorded act of asking for work); Book 6 links to it and describes the message form.',
 'self':'Defined in Book 1 as the inside view of an identity, in one short section; Book 16 links to it and gathers.',
 'unknown':'One entry, defined in Book 1; Book 2 links to it and adds reach in its own section without a second entry.',
 'event':'One entry, defined in Book 1 (a record that a happening took place, of a type from a closed list); Book 6 links to it.'}
defaddr={}
for w,b,_ in SAME:
    t=open('out/'+files[b]).read(); eb=t.split('## Entries')[1].split('## Disagreements')[0]
    for l in eb.split('\n'):
        p=[x.strip() for x in l.strip('- ').split('|')]
        if len(p)>=3 and re.sub(r'[`*]','',p[0]).lower()==w: defaddr[w]=p[2]
for b in range(17):
    L=[f'# Second pass for Book {b}. {T[b]}','','Your outline passed the script check. This second pass settles what crossed between books. Revise your output file IN PLACE.','','## Rules for this pass','','- Addresses are now fixed. Do NOT renumber or reorder existing sections. A new section takes the next free number in your book (its place in reading order can be said in its Links line).','- `/tmp/claude-0/s/394193438995/scratchpad/outlines/pass2/all-sections.md` lists every section of every book with its address. Use real addresses in your Links lines wherever you wrote only a book number.','- The owner\'s rule on words: fewest words, furthest apart; two words become one unless a rule, a record or a check treats them differently. The first pass produced 315 new entries across the set, which is too many. Go through your Entries once more: keep a word as an entry only if a rule, a record or a check would treat it differently from its nearest neighbour; otherwise the section says the idea in plain words and its line becomes `Arrives at: none (said in plain words)`. List what you demoted under "Disagreements and doubts".','- Your own Fates block stays as it is, except where a section you remove or add changes an address.','']
    inc=moved.get(b,[])
    L+=[f'## Ideas other books sent to yours ({len(inc)})','']
    if inc:
        L+=['Each line: id | from book | why it was sent | the idea | the source\'s words | repository path:line | quote check.','']
        for i,fb,why in inc:
            x=idx[i]; L.append(f"- {i} | from Book {fb} | {why} | {x['idea']} | \"{x['quote']}\" | {x['full']} | {x['v']}")
        L+=['','Give each one a fate in a NEW block `## Received`, placed directly after your Fates block and before `## Entries`, one line per id in the order above: `<id> placed <address>` / `<id> merged <id of one of your ideas or another received idea>` / `<id> out <class>: reason` / `<id> returned: reason` (only if it truly belongs to the book that sent it; you may not send it on to a third book). Add the id to the Ideas line of the section that takes it.']
    else: L+=['None. Add an empty block `## Received` with the single line `none` directly after your Fates block and before `## Entries`.']
    L+=['','## Words claimed by more than one book','']
    mine=[(w,db,ob) for w,db,ob in SAME if db==b or b in ob]
    for w,db,ob in mine:
        if db==b: L.append(f'- "{w}": YOU define it (it stays in your Entries). {NOTE.get(w,"")} Linking books: {", ".join(map(str,ob))}.')
        else: L.append(f'- "{w}": Book {db} defines it at {defaddr.get(w,"?")}. Remove it from your Entries; your section keeps its claim, links to {defaddr.get(w,"that section")} in its Links line, and its line becomes `Arrives at: none (links to {w}, {defaddr.get(w,"")})`. {NOTE.get(w,"")}')
    for s in DIFF.get(b,[]): L.append('- '+s)
    if not mine and b not in DIFF: L.append('None for your book.')
    open(f'pass2/{b:02d}.md','w').write('\n'.join(L))
    print(b,len(inc),'received;',len(mine),'shared words;',len(DIFF.get(b,[])),'conflicts')
