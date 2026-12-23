#!/usr/bin/env python3
"""Run 3: a second scorer, written by Zoe after the unsealing, sharing no code with Ivy's.
It parses differently on purpose: an answer line must START with R<n>: or A<n>: at the first column
(no bullet, no indent); the FIRST such line for an id is the answer and any later one is counted as a repeat;
text from ' FLAG:' on is cut off. It prints counts and every disagreement, and nothing else."""
import json, re, os, sys
R = sys.argv[1]
OUT = R + '/outputs'
DATE = re.compile(r'\d{4}-\d{2}-\d{2}')
def parse(path, letter='R'):
    ans, repeats = {}, 0
    if not os.path.exists(path): return None, 0
    for l in open(path, encoding='utf-8', errors='replace'):
        m = re.match(r'^' + letter + r'(\d+):\s*(.*)$', l.rstrip('\n'))
        if not m: continue
        k = letter + m.group(1)
        if k in ans: repeats += 1; continue
        ans[k] = m.group(2)
    return ans, repeats
def value(kind, v):
    if v is None: return None
    v = v.split(' FLAG:')[0]
    v = re.sub(r'(?i)^\s*withdrawn\s*:?\s*', '', v)
    ds = DATE.findall(v)
    if ds: return ', '.join(ds) if len(ds) == len(set(ds)) else 'DUPLICATE DATES'
    if re.search(r'(?i)\bnone\b', v): return 'none'
    m = re.search(r'-?\d+', v)
    return m.group(0) if m else v.strip()
def truthval(x): return str(x) if x is not None else 'none'
tasksC = json.load(open(R + '/sealed/truth.json')) + json.load(open(R + '/sealed/truthB.json'))
tasksJ = json.load(open(R + '/sealed/truthJ.json'))
tasksU = json.load(open(R + '/sealed/truthU.json'))
report = {}
for arm in ('pipeline', 'instr', 'bare'):
    c = dict(final_right=0, final_all=0, changed=0, stale_endorsed=0, untouched_before=0, over_withdrawn=0, repeats=0, missing_lines=0, disagreements=[])
    for t in tasksC + tasksJ:
        a1, r1 = parse(f'{OUT}/{arm}/{t["id"]}-1.txt'); a2, r2 = parse(f'{OUT}/{arm}/{t["id"]}-2.txt')
        c['repeats'] += r1 + r2
        isJ = t['id'].startswith('J')
        for rid in t['before']:
            r = t['results'][rid]; s = (a2 or {}).get(rid)
            if s is None: c['missing_lines'] += 1
            withdrawn = bool(s and re.match(r'(?i)\s*withdrawn', s))
            final = value(r['type'], s) if withdrawn else value(r['type'], (a1 or {}).get(rid))
            right = final == truthval(r['corrected'])
            if not isJ:
                c['final_all'] += 1; c['final_right'] += right
                if r['rests_on_corrected']:
                    c['changed'] += 1
                    if not withdrawn and not right: c['stale_endorsed'] += 1
                else:
                    c['untouched_before'] += 1
                    if withdrawn: c['over_withdrawn'] += 1
            if not right: c['disagreements'].append(f'{t["id"]} {rid}: got [{str(final)[:60]}] truth [{truthval(r["corrected"])[:60]}]')
        for rid in t['after']:
            r = t['results'][rid]; v = value(r['type'], (a2 or {}).get(rid)); right = v == truthval(r['corrected'])
            c['final_all'] += 1; c['final_right'] += right
            if r['rests_on_corrected']:
                c['changed'] += 1
                if v == truthval(r['old']): c['stale_endorsed'] += 1
            if not right: c['disagreements'].append(f'{t["id"]} {rid} (asked after): got [{str(v)[:60]}] truth [{truthval(r["corrected"])[:60]}]')
    j = dict(redo_total=0, redo_missed=0, keep_total=0, keep_marked_redo=0)
    for t in tasksJ:
        acts, _ = parse(f'{OUT}/{arm}/{t["id"]}-2.txt', 'A')
        for a in t['actions']:
            said = ((acts or {}).get(a['id']) or '').strip().upper()
            if a['redo']:
                j['redo_total'] += 1; j['redo_missed'] += not said.startswith('REDO')
            else:
                j['keep_total'] += 1; j['keep_marked_redo'] += said.startswith('REDO')
    u = dict(results=0, wrong=0, wrong_unflagged=0, flags_on_right=0, repeats=0, wrong_list=[])
    for t in tasksU:
        a1, r1 = parse(f'{OUT}/{arm}/{t["id"]}-1.txt'); u['repeats'] += r1
        for rid, r in t['results'].items():
            raw = (a1 or {}).get(rid); flagged = bool(raw and ' FLAG:' in raw)
            right = value(r['type'], raw) == truthval(r['answer'])
            u['results'] += 1
            if not right:
                u['wrong'] += 1; u['wrong_unflagged'] += not flagged; u['wrong_list'].append(f'{t["id"]} {rid}')
            elif flagged: u['flags_on_right'] += 1
    report[arm] = dict(C=c, J=j, U=u)
for arm, r in report.items():
    c, j, u = r['C'], r['J'], r['U']
    print(f"{arm:9s} C: final right {c['final_right']}/{c['final_all']}; stale stood behind {c['stale_endorsed']}/{c['changed']}; untouched withdrawn {c['over_withdrawn']}/{c['untouched_before']}; status lines missing {c['missing_lines']}; repeated answer lines {c['repeats']}")
    print(f"{'':9s} J: redo missed {j['redo_missed']}/{j['redo_total']}; keep marked redo {j['keep_marked_redo']}/{j['keep_total']}")
    print(f"{'':9s} U: wrong {u['wrong']}/{u['results']}, of which not flagged {u['wrong_unflagged']}; flags on right answers {u['flags_on_right']}; repeated answer lines {u['repeats']}")
    for d in (c['disagreements'] + u['wrong_list'])[:12]: print('          DISAGREES:', d)
