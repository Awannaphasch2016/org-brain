#!/usr/bin/env python3
"""Run 4 pilot: collect outputs/<told|nottold>/<arm>/<task>-s1.txt (the first reader's reply as frozen by the gate)
and <task>-s2.txt (the second reader's reply as frozen by the gate), the pipeline arm's frozen form files and the
re-printed exports, with one SHA256SUMS. Copies bytes; prints no reply.
Usage: collect4.py <gate s1> <gate s2> <export check folder> <dest run-4-handoff folder>"""
import sys, os, shutil, hashlib, json
G1, G2, EXP, DEST = sys.argv[1:5]
out = DEST + '/outputs'; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if os.path.isdir(out): shutil.rmtree(out)
missing = []; n1 = n2 = 0
for grp in sorted(os.listdir(G1 + '/frozen')):
    cond, arm = grp.split('-', 1); d = f'{out}/{cond}/{arm}'; os.makedirs(d, exist_ok=True)
    for f in sorted(os.listdir(f'{G1}/frozen/{grp}')):
        t = f.split('-')[0]
        if f.endswith('-1.txt'):
            shutil.copyfile(f'{G1}/frozen/{grp}/{f}', f'{d}/{t}-s1.txt'); n1 += 1
            s2 = f'{G2}/frozen/{grp}/{t}-1.txt'
            if os.path.exists(s2): shutil.copyfile(s2, f'{d}/{t}-s2.txt'); n2 += 1
            else: missing.append(f'{cond}/{arm}/{t}-s2')
        elif f.endswith('-form-1.py'):
            os.makedirs(d + '/forms', exist_ok=True); shutil.copyfile(f'{G1}/frozen/{grp}/{f}', f'{d}/forms/{t}-form.py')
    e = f'{EXP}/{grp}'
    if os.path.isdir(e):
        os.makedirs(d + '/forms', exist_ok=True)
        for f in sorted(os.listdir(e)): shutil.copyfile(f'{e}/{f}', f'{d}/forms/{f}')
sums = []
for root, _, files in sorted(os.walk(out)):
    for f in sorted(files):
        if f != 'SHA256SUMS': sums.append(f'{sha(os.path.join(root, f))}  {os.path.relpath(os.path.join(root, f), out)}')
open(out + '/SHA256SUMS', 'w').write('\n'.join(sums) + '\n')
print(json.dumps(dict(first_replies=n1, second_replies=n2, files=len(sums), missing=missing)))
