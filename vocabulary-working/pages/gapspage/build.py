import json,re
d=json.load(open('/tmp/claude-0/s/394193438995/scratchpad/gaps/merged.json'))
K='https://github.com/Awannaphasch2016/karant/blob/1738a6a7ccd2b97159e5abf43b82f9e7134c8b67/'
S='https://github.com/Awannaphasch2016/ss-automation/blob/2850b3d5cb1cb744be63766fc62634b63f45a55a/'
FILES=[ # (pattern in src text, url base)
 (r'adr/0007(?:-borrowed-vocabulary\.md)?',K+'docs/adr/0007-borrowed-vocabulary.md'),
 (r'analogy-register\.md',K+'docs/record/analogy-register.md'),
 (r'bending-semantic-space\.md',K+'docs/record/bending-semantic-space.md'),
 (r'storage\.md',K+'docs/agents/storage.md'),
 (r'semantic-alignment(?:/| )SKILL\.md',K+'.claude/skills/semantic-alignment/SKILL.md'),
 (r'writing-for-agents(?:/| )SKILL\.md',K+'.claude/skills/writing-for-agents/SKILL.md'),
 (r'preferences/([a-zA-Z\-]+\.md)',K+'preferences/'),
 (r'CONTEXT\.md',K+'CONTEXT.md'),
 (r'SS axioms\.yaml',S+'.claude/kernel/axioms.yaml'),
 (r'SS principles\.yaml',S+'.claude/kernel/principles.yaml'),
 (r'SS glossary\.yaml',S+'.claude/kernel/glossary.yaml'),
 (r'SS memory-systems\.md',S+'docs/guides/memory-systems.md'),
 (r'SS consciousness-architecture\.md',S+'docs/guides/consciousness-architecture.md'),
 (r'SS thinking-tuple-protocol\.md',S+'docs/guides/thinking-tuple-protocol.md'),
 (r'SS FEEDBACK_LOOP_TAXONOMY\.md',S+'docs/FEEDBACK_LOOP_TAXONOMY.md'),
 (r'SS schema\.yaml',S+'.claude/kernel/schema.yaml'),
 (r'SS aspects\.yaml',S+'.claude/kernel/aspects.yaml'),
 (r'SS frames\.yaml',S+'.claude/kernel/frames.yaml'),
 (r'SS abstraction-levels\.yaml',S+'.claude/kernel/abstraction-levels.yaml'),
 (r'INVARIANTS\.md',K+'docs/loops/INVARIANTS.md'),
 (r'routes\.md',K+'docs/agents/routes.md'),
 (r'assumption-types\.md',K+'docs/agents/assumption-types.md'),
]
def links(src):
    out=[]
    for part in [p.strip() for p in src.split(';') if p.strip()]:
        url=None
        for pat,base in FILES:
            m=re.search(pat,part)
            if m:
                url=base+(m.group(1) if m.groups() and base.endswith('/') else '')
                break
        ln=re.search(r'L(\d+)(?:-(\d+))?',part)
        if url and ln: url+=f"#L{ln.group(1)}"+(f"-L{ln.group(2)}" if ln.group(2) else '')
        if not url and 'issue 738' in part: url='https://github.com/Awannaphasch2016/org-brain/issues/738#issuecomment-7952224531'
    out.append([part,url])
    return out
ASK={
"A5":("Which lines must every dictionary entry carry?",[["Three required, the rest optional","Every entry says what it is, what it differs from and where its word came from. Tradition, Where we depart and In code are written only when there is something to say. Fewer forced lines; your Karant rule already says this.",1],["Keep every line required","Every entry looks the same and a check can demand each line. The risk, in Karant's words: a line written to fill a slot is worse than an absent one.",0]]),
"A15":("After the renames, do dated records keep the words they were written with?",[["Records keep their old words","Decision records and the research record stay as written. The dictionary carries a dated table from each old word to its new one, so they still decode. This changes one line of the plan, which today says no mapping is left at the end.",1],["Rewrite everything","One vocabulary everywhere and no table, as the plan says today. The cost: a dated record no longer shows what was actually written that day, and an old stored value cannot be told from a new one.",0]]),
"B9":("Should the books mark what is planned and not yet built?",[["Mark the planned passages","Whatever is unmarked is claimed as built. A planned passage carries a mark. For dictionary entries the mark already exists and is checked by a script.",1],["No marks","The books read more cleanly. The risk: a reference work states as built what was only planned.",0]]),
"C3":("On a question of fact, does a record outrank a person's statement, yours included?",[["Records win on facts","On what happened, the most direct observation wins: a log over a statement, anyone's. On goals and values, your word is final. This is your own rule in Karant.",1],["A person's statement wins","Simpler: the person in charge is right about everything. The risk: a mistaken statement overrides what the log shows.",0]]),
"A9":("Must the algebra book show concepts that come out of combining its primitives?",[["Yes, as its acceptance test","The book lists concepts nobody added by hand that follow from combining the primitives. Your finding in Karant: without that, it is a glossary, not an algebra.",1],["No such test","The primitives are accepted as a list.",0]]),
"E2":("Use the word \"principal\" for the one in whose name an act is done?",[["Use \"principal\"","Borrowed from agency law with its meaning, as Karant does. It gives a word to the party who ruled, apart from the hand that carried the act out.",1],["Avoid it","Book 1 keeps one identity per act and no word for the second party.",0]]),
"F1":("Should a rule's record say two things: where the rule is carried, and what happens when it is broken?",[["Two lines on every rule","First line: where the rule is carried (code or database, instructions, nowhere). Second line: what happens to a breach, worst to best: nothing; findable afterwards; made costly; refused when checked; cannot be written. The second line carries the date that result was last seen on a planted breach, written by a run and never typed. Today's four grades become three carriers plus this line, and the 36 graded rules are graded again.",1],["Keep the one ladder","Grade keeps its present meaning (tested, coded, prompted, debt). Three different things go on grading \"tested\", and \"cannot be written\" has no place.",0]]),
"F5":("Should the manual be a table from each kind of task to its one door?",[["A routes table","Each kind of task names the one way it is done, and whether that way is code or judgement. A task with no row is a gap to file. Karant's routes file works this way.",1],["Free-form how-to","Easier to write; nothing shows which tasks have no agreed way.",0]]),
"A1":("Adopt the rule that a word is borrowed with its meaning, narrowed with the narrowing stated, or coined?",[["Adopt the rule","Each entry gains an Origin line saying which of the three it is and, if borrowed, from which field. A borrowed word is never given a new meaning without saying so.",1],["Not now","Entries keep recording only the project a word came from.",0]]),
"B1":("Keep the word \"entity\" in Book 1?",[["Keep \"entity\", stated as narrowed","Zoe's and Ivy's joint recommendation. The entry says it is borrowed from domain modelling and how it is narrowed. Karant avoids the word, for a stated reason, and takes the opposite stance.",1],["Replace it","Use another word for the root of Book 1. Book 1 and its seven entries are rewritten.",0]]),
"E4":("Add a patterns book in two parts (organizations, and Org Brain's own build)?",[["Add the patterns book","Each pattern: the problem, when it applies, the arrangement, its cost, when not to use it, and where we saw it work. Karant's catalogue of arrangements and its eight dimensions come back in.",1],["Not a separate book","Patterns stay scattered in the other books.",0]]),
"E7":("Is a preference a person's stated taste, and an agent's own leaning a tendency?",[["Yes, two words","Preference follows Karant: a lasting choice about presentation that a person states, outranked by rules. What an agent tends to do unprompted is a tendency.",1],["One word for both","Simpler, but the two sources already use \"preference\" in two senses.",0]]),
"G1":("Is the closing book (body, mind and soul) built on the four layers from SS Automation's consciousness guide?",[["Yes, that frame","Self, memory, metacognition, and thinking-and-acting give the closing book its parts. The book keeps the guide's limit: structure, not a claim about experience.",1],["No","The closing book is planned without it.",0]]),
"G5":("Is soul what cannot change without it becoming a different one, and self what it is like (personality included)?",[["Yes, that split","Personality, preferences and tendencies belong to self and can change with experience. Purpose, values and the lines never crossed belong to soul.",1],["A different split","You have another line between the two in mind.",0]]),
"G6":("Should each book's opening quote come from your own sources first?",[["Own sources first","The quote is a line from Karant or SS Automation, cited like any passage. An outside quote is used only when checked against its original.",1],["Any good quote","More choice, with the risk of a misquoted source in a reference work.",0]]),
"H3":("Should passage numbers be visible and easy to say aloud?",[["Visible, sayable numbers","Each passage shows its number, and a number appears with its name on first use. You answer by voice, so an address has to be sayable.",1],["Invisible anchors","The page reads more cleanly; a passage can be linked but not named in speech.",0]]),
}
def cls(w):
    if w.startswith('owner (new'): return 'new'
    if w.startswith('owner at'): return 'schema'
    if w.startswith('owner'): return 'asked'
    if w in('none',): return 'none'
    if w.startswith('later'): return 'later'
    if w.startswith('Hugo') and 'Ivy' not in w: return 'schema'
    if w.startswith('depends'): return 'depends'
    return 'us'
names={g['id']:g['name'] for g in d['groups']}
out=[]
for g in d['gaps']:
    who=set()
    for b in g['by']:
        who.add({'Z':'Zoe','I':'Ivy','H':'Hugo','O':'you'}.get(b[0],'Zoe'))
    it={'id':g['id'],'group':names[g['id'][0]],'idea':g['idea'],'quote':g.get('quote',''),'links':links(g['src']),'ob':g['ob'],'fill':g['fill'],'where':g['where'],'who':g['who'],'cls':cls(g['who']),'by':sorted(who),'check':g.get('check','')}
    if g['id'] in ASK and it['cls'] in('new','asked'):
        q,opts=ASK[g['id']]; it['ask']=q; it['opts']=[{'name':a,'text':b,'rec':bool(c)} for a,b,c in opts]
    out.append(it)
json.dump(out,open('/tmp/claude-0/s/394193438995/scratchpad/gapspage/site/gaps.json','w'),ensure_ascii=False)
import collections
print(len(out),collections.Counter(i['cls'] for i in out))
print('owner items without ask:',[i['id'] for i in out if i['cls'] in('new','asked') and 'ask' not in i])
print('unlinked:',[(i['id'],l[0]) for i in out for l in i['links'] if not l[1]][:20])
