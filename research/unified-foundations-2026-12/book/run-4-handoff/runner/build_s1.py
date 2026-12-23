#!/usr/bin/env python3
"""Run 4 pilot: build the folders of the first readers, exactly as PROTOCOL-PILOT.md lists what each is handed.
message-1.md = [instr line, instr arm only] [Hugo's PREFIX, pipeline arm only] [told line, told condition only], a blank line, <task>-s1.md.
Lines and files are taken from the published protocol and inputs by script; nothing is typed in here.
Usage: build_s1.py <run-4-handoff folder> <dest> <arms, comma separated> [pipeline-arm folder]"""
import sys, os, re, shutil, hashlib
R, DEST, ARMS = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
PIPE = sys.argv[4] if len(sys.argv) > 4 else None
prot = open(R + '/PROTOCOL-PILOT.md').read()
instr = re.search(r'In the \*\*instr\*\* arm only, this line: "([^"]+)"', prot).group(1)
told = re.search(r'In the \*\*told\*\* condition only, this line, word for word: "([^"]+)"', prot).group(1)
assert prot.count(instr) == 2 and told in prot      # the instr line is given twice in the protocol, identically
sheet = open(R + '/inputs/CONVENTIONS.md').read()
tasks = sorted(f[:-6] for f in os.listdir(R + '/inputs') if f.endswith('-s1.md'))
n = 0
for cond in ('told', 'nottold'):
    for arm in ARMS:
        for t in tasks:
            d = f'{DEST}/{cond}-{arm}/{t}'; os.makedirs(d + '/work', exist_ok=True)
            open(d + '/sheet.md', 'w').write(sheet)
            head = []
            if arm == 'instr': head.append(instr)
            if arm == 'pipeline':
                head.append(open(PIPE + '/PREFIX.txt').read().strip())
                for line in open(PIPE + '/FILES.txt'):          # "<file> <where>" : where is 'folder' or 'work'
                    name, where = line.split()
                    shutil.copy(f'{PIPE}/{name}', d + ('/work/' if where == 'work' else '/') + name)
            if cond == 'told': head.append(told)
            open(d + '/message-1.md', 'w').write('\n'.join(head) + ('\n' if head else '') + '\n' + open(f'{R}/inputs/{t}-s1.md').read())
            n += 1
print('first-reader folders built:', n, '| tasks', tasks, '| arms', ARMS)
print('instr line :', instr); print('told line  :', told)
