#!/usr/bin/env python3
"""Run 3: collect every arm's replies into outputs/<arm>/<task>-1.txt and -2.txt, with one SHA256SUMS.

It copies bytes; it changes nothing and prints no reply. The first reply is always the copy the gate froze
before the second message was released. For the pipeline arm the second reply and both states of the form
file are the gate's frozen copies too. For the two control arms the second reply is taken from the reader's
folder at the end of the run (the earlier gates did not freeze it); nothing arrives after a second reply.
Usage: collect.py <dest>   (dest is the run-3-correction folder of a checkout)
"""
import sys, os, shutil, hashlib, json, re
S = '/tmp/claude-0/s/394193438995/scratchpad'
SETS = [('instr', S + '/run3', S + '/run3-gate'), ('bare', S + '/run3', S + '/run3-gate'),
        ('instr', S + '/run3b', S + '/run3b-gate'), ('bare', S + '/run3b', S + '/run3b-gate'),
        ('pipeline', S + '/run3p', S + '/run3p-gate')]
TASKS = [f'T{i:02d}' for i in range(1, 49)] + [f'J{i:02d}' for i in range(1, 17)] + [f'U{i:02d}' for i in range(1, 21)]
dest = sys.argv[1]
out = os.path.join(dest, 'outputs')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
missing, sums, notes = [], [], []
for arm, run, gate in SETS:
    for t in TASKS:
        d = os.path.join(run, arm, t)
        if not os.path.isdir(d): continue
        os.makedirs(os.path.join(out, arm), exist_ok=True)
        two = os.path.exists(os.path.join(gate, 'turn2', t + '.md'))
        f1 = os.path.join(gate, 'frozen', arm, t + '-1.txt')
        if os.path.exists(f1): shutil.copyfile(f1, os.path.join(out, arm, t + '-1.txt'))
        else: missing.append(f'{arm}/{t}-1')
        cur1 = os.path.join(d, 'reply-1.txt')
        if os.path.exists(f1) and os.path.exists(cur1) and sha(f1) != sha(cur1): notes.append(f'{arm}/{t}: reply-1.txt in the folder differs from the frozen copy; the frozen copy is published')
        if two:
            f2 = os.path.join(gate, 'frozen', arm, t + '-2.txt'); r2 = os.path.join(d, 'reply-2.txt')
            src = f2 if os.path.exists(f2) else (r2 if os.path.exists(r2) else None)
            if src: shutil.copyfile(src, os.path.join(out, arm, t + '-2.txt'))
            else: missing.append(f'{arm}/{t}-2')
            if os.path.exists(f2) and os.path.exists(r2) and sha(f2) != sha(r2): notes.append(f'{arm}/{t}: reply-2.txt in the folder differs from the frozen copy; the frozen copy is published')
        if arm == 'pipeline':
            os.makedirs(os.path.join(out, arm, 'forms'), exist_ok=True)
            got = False
            for k in ('1', '2'):
                ff = os.path.join(gate, 'frozen', arm, f'{t}-form-{k}.py')
                if os.path.exists(ff): shutil.copyfile(ff, os.path.join(out, arm, 'forms', f'{t}-form-{k}.py')); got = True
            if not got:
                # a reader that named its form file otherwise: publish every .py it wrote, apart from the harness
                extra = [p for p in sorted(os.listdir(os.path.join(d, 'work'))) if p.endswith('.py') and p not in ('harness.py', 'harness_j.py')]
                for p in extra: shutil.copyfile(os.path.join(d, 'work', p), os.path.join(out, arm, 'forms', f'{t}-other-{p}'))
                notes.append(f'pipeline/{t}: no form.py was frozen by the gate; published from the folder at the end: {extra or "nothing found"}')
for root, _, files in sorted(os.walk(out)):
    for f in sorted(files):
        if f == 'SHA256SUMS': continue
        p = os.path.join(root, f); sums.append(f'{sha(p)}  {os.path.relpath(p, out)}')
open(os.path.join(out, 'SHA256SUMS'), 'w').write('\n'.join(sums) + '\n')
by = {}
for l in sums:
    arm = l.split('  ')[1].split('/')[0]; by[arm] = by.get(arm, 0) + 1
# every reply must hold at least one answer line; counted, not printed
noR = []
for l in sums:
    rel = l.split('  ')[1]
    if rel.endswith('.txt') and not re.search(r'^R\d+:', open(os.path.join(out, rel), errors='replace').read(), re.M): noR.append(rel)
print(json.dumps(dict(files_by_arm=by, missing=missing, notes=notes, replies_with_no_R_line=noR), indent=1))
