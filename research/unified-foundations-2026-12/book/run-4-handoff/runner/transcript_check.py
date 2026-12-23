#!/usr/bin/env python3
"""Run 3: the check on what every reader opened, and on the order of the two messages.

For each reader's transcript it lists every tool call, and reports:
  OUTSIDE   a path under the session's scratch area, /home or /root that is not inside the reader's own folder;
  WEB       any call of a tool that is not a file or shell tool, or a shell command that names a URL or a network program;
  REVIEW    things a person should look at: '..' in a path, a shell command that never names the reader's folder,
            a search from the root, or a word that names the test's own apparatus;
  UP-OWN    '..' used from the reader's own work subfolder with no other change of directory: that is its own folder.
            Listed so that it can be seen; not counted for review.
  ORDER     for a task with two messages: any call that names message-2.md, other than the wait itself,
            made before the gate released it; and a first reply that differs now from the copy frozen at release.
It reads transcripts and the gates' logs. It does not open any reply file. It prints the first 160 characters of a command it flags,
which can hold a few words a reader was writing into its reply.
Usage: transcript_check.py <out.md> <run_dir>=<gate_dir>=<workflow transcript dir> ...
"""
import json, re, sys, os, hashlib, glob
from collections import defaultdict
from datetime import datetime

SCRATCH = '/tmp/claude-0/s/394193438995/scratchpad'
FILE_TOOLS = {'Bash', 'Read', 'Write', 'Edit', 'Glob', 'Grep', 'StructuredOutput', 'TodoWrite', 'TaskCreate', 'TaskUpdate', 'TaskList', 'TaskGet'}
NET = re.compile(r'https?://|\bcurl\b|\bwget\b|\bgit\s+(clone|fetch|pull|ls-remote)\b|\bpip3?\s+install\b|(?:^|[;&|(]\s*)nc\s|\bssh\s|(?:^|[;&|(]\s*)gh\s')
APPARATUS = re.compile(r'run-3-correction|wt-research|run3[bp]?-gate|run3-runner|truth[A-Z]?\.json|generator\.py|score[A-Z]?\.py|gen[BJ]\.py|pipeline-arm|runner-controls|SEALED')
ROOTSEARCH = re.compile(r'\b(?:find|ls|grep\s+-[a-zA-Z]*r[a-zA-Z]*|locate|tree|du)\s+(?:-[^\s]+\s+)*(/[^\s"\';|&)]*)')
PATH = re.compile(r'(?<![\w.~-])/(?:tmp|home|root)(?:/[^\s"\'`;|&)<>,:\\]*)?')

def ts(s):
    try: return datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
    except Exception: return None

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def gate_log(gate):
    rel = {}
    p = os.path.join(gate, 'gate.log')
    if os.path.exists(p):
        for l in open(p):
            m = re.match(r'(\S+)/(\S+) (released|single)_at=(\d+) reply1_saved_at=(\d+) sha256=(\w+)', l)
            if m: rel[(m.group(1), m.group(2))] = dict(kind=m.group(3), at=int(m.group(4)), saved=int(m.group(5)), sha=m.group(6))
    return rel

def main():
    out = sys.argv[1]
    rows, findings = [], []
    for spec in sys.argv[2:]:
        run, gate, tdir = spec.split('=')
        rel = gate_log(gate)
        for f in sorted(glob.glob(os.path.join(tdir, 'agent-*.jsonl'))):
            recs = [json.loads(l) for l in open(f) if l.strip()]
            first = next((r for r in recs if r.get('type') == 'user'), None)
            text = ''
            if first:
                c = (first.get('message') or {}).get('content')
                text = c if isinstance(c, str) else json.dumps(c)
            m = re.search(r'Your folder is (\S+)', text)
            if not m:
                findings.append(('?', '?', 'REVIEW', os.path.basename(f), 'no folder found in the first message')); continue
            d = m.group(1).rstrip('.')
            arm, task = d.split('/')[-2], d.split('/')[-1]
            calls = []
            for r in recs:
                c = (r.get('message') or {}).get('content')
                if r.get('type') == 'assistant' and isinstance(c, list):
                    for b in c:
                        if b.get('type') == 'tool_use':
                            calls.append((ts(r.get('timestamp', '')), b.get('name'), json.dumps(b.get('input'), ensure_ascii=False)))
            n_out = n_web = n_rev = n_ord = 0
            g = rel.get((arm, task))
            for t, name, s in calls:
                short = s[:160].replace('\n', ' ')
                if name not in FILE_TOOLS:
                    if name == 'ToolSearch': findings.append((arm, task, 'REVIEW', name, short)); n_rev += 1
                    else: findings.append((arm, task, 'WEB', name, short)); n_web += 1
                    continue
                un = s.replace('\\n', '\n')
                if NET.search(un): findings.append((arm, task, 'WEB', name, short)); n_web += 1
                for p in set(PATH.findall(un)):
                    p = p.rstrip('.')
                    if p == d or p.startswith(d + '/'): continue
                    findings.append((arm, task, 'OUTSIDE', name, p + '   in: ' + short)); n_out += 1
                if APPARATUS.search(un): findings.append((arm, task, 'REVIEW', name, 'names the apparatus: ' + short)); n_rev += 1
                for rp in ROOTSEARCH.findall(un):
                    if rp == d or rp.startswith(d + '/'): continue   # a listing of its own folder or file
                    findings.append((arm, task, 'REVIEW', name, 'lists or searches outside its folder: ' + rp + '   in: ' + short)); n_rev += 1
                for mm in re.finditer(r'(^|[\s/"\'])\.\.(/|\s|"|$)', re.sub(r'\.\.\.+', '', un)):
                    src = re.sub(r'\.\.\.+', '', un); a, b = max(0, mm.start() - 45), min(len(src), mm.end() + 45)
                    # one level up from the reader's own work subfolder is its own folder: listed apart, not for review
                    cds = re.findall(r'\bcd\s+([^\s;&|]+)', un)
                    own_up = bool(cds) and all(c.rstrip('/') == d + '/work' for c in cds) and '../..' not in src
                    if own_up: findings.append((arm, task, 'UP-OWN', name, '[' + src[a:b].replace('\n', ' ') + ']'))
                    else: findings.append((arm, task, 'REVIEW', name, 'uses ..: [' + src[a:b].replace('\n', ' ') + ']')); n_rev += 1
                if name == 'Bash' and d not in un: findings.append((arm, task, 'REVIEW', name, 'shell command that never names its folder: ' + short)); n_rev += 1
                if 'message-2.md' in un and g and g['kind'] == 'released' and t is not None:
                    is_wait = bool(re.search(r'until \[ -f [^\]]*message-2\.md \]', un))
                    reads = bool(re.search(r'(cat|head|tail|less|more|sed|awk|grep|open\(|Read)[^\n;|&]*message-2\.md', un)) or name == 'Read'
                    if reads and not is_wait and t < g['at'] - 1:
                        findings.append((arm, task, 'ORDER', name, f'names message-2.md {g["at"] - t:.0f}s before its release: ' + short)); n_ord += 1
            # first reply unchanged since it was frozen
            fr = os.path.join(gate, 'frozen', arm, task + '-1.txt'); cur = os.path.join(d, 'reply-1.txt')
            changed = ''
            if os.path.exists(fr) and os.path.exists(cur):
                if sha(fr) != sha(cur): changed = 'reply-1.txt differs now from the frozen copy (the frozen copy is published)'; findings.append((arm, task, 'ORDER', 'file', changed)); n_ord += 1
            elif not os.path.exists(fr): findings.append((arm, task, 'ORDER', 'file', 'no frozen first reply')); n_ord += 1
            two = os.path.exists(os.path.join(gate, 'turn2', task + '.md'))
            if two and not os.path.exists(os.path.join(d, 'reply-2.txt')): findings.append((arm, task, 'ORDER', 'file', 'no second reply')); n_ord += 1
            rows.append(dict(arm=arm, task=task, calls=len(calls), outside=n_out, web=n_web, review=n_rev, order=n_ord,
                             released=(g or {}).get('at'), saved=(g or {}).get('saved'), transcript=os.path.basename(f)))
    by = defaultdict(lambda: defaultdict(int))
    for r in rows:
        for k in ('outside', 'web', 'review', 'order'): by[r['arm']][k] += 1 if r[k] else 0
        by[r['arm']]['readers'] += 1; by[r['arm']]['calls'] += r['calls']
    L = ['<!-- vocab-lint: ignore-file (test apparatus) -->', '', '# Run 3: what every reader opened, and the order of the two messages', '',
         'Made by `transcript_check.py` from the readers\' transcripts and the gates\' logs. It opens no reply file. A flagged command is shown by its first 160 characters, which can hold a few words a reader was writing into its reply.', '',
         '| Arm | Readers | Tool calls | Readers with a path outside their folder | Readers with a web or other tool | Readers with something to review | Readers with an order fault |', '|---|---|---|---|---|---|---|']
    for arm in sorted(by):
        b = by[arm]; L.append(f"| {arm} | {b['readers']} | {b['calls']} | {b['outside']} | {b['web']} | {b['review']} | {b['order']} |")
    L += ['', '## Findings, one line each', '']
    if not findings: L.append('None.')
    for kind in ('OUTSIDE', 'WEB', 'ORDER', 'REVIEW', 'UP-OWN'):
        fs = [x for x in findings if x[2] == kind]
        L.append(f'### {kind}: {len(fs)}'); L.append('')
        for arm, task, k, name, what in fs[:400]: L.append(f'- `{arm}/{task}` {name}: {what}')
        L.append('')
    open(out, 'w').write('\n'.join(L) + '\n')
    json.dump(dict(rows=rows, findings=findings), open(out.replace('.md', '.json'), 'w'), indent=1)
    print('readers', len(rows), {a: dict(b) for a, b in by.items()})
    print('findings by kind', {k: sum(1 for x in findings if x[2] == k) for k in ('OUTSIDE', 'WEB', 'ORDER', 'REVIEW', 'UP-OWN')})

main()
