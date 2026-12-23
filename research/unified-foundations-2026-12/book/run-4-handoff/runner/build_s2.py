#!/usr/bin/env python3
"""Run 4 pilot: build the folders of the second readers from the frozen replies of the first.
message-1.md = <task>-s2-template.md with {{READER_ONE_REPLY}} replaced by the first reader's frozen reply, byte for byte.
The folder holds that file and the convention sheet, and nothing else.
Usage: build_s2.py <run-4-handoff folder> <gate folder of session 1> <dest>"""
import sys, os
R, GATE, DEST = sys.argv[1], sys.argv[2], sys.argv[3]
sheet = open(R + '/inputs/CONVENTIONS.md', 'rb').read()
n = 0; missing = []
for ca in sorted(os.listdir(GATE + '/frozen')):
    for f in sorted(os.listdir(f'{GATE}/frozen/{ca}')):
        if not f.endswith('-1.txt'): continue
        t = f[:-6]; reply = open(f'{GATE}/frozen/{ca}/{f}', 'rb').read()
        tpl = open(f'{R}/inputs/{t}-s2-template.md', 'rb').read()
        assert tpl.count(b'{{READER_ONE_REPLY}}') == 1, t
        d = f'{DEST}/{ca}/{t}'; os.makedirs(d + '/work', exist_ok=True)
        out = tpl.replace(b'{{READER_ONE_REPLY}}', reply)
        assert reply in out and len(out) == len(tpl) - len(b'{{READER_ONE_REPLY}}') + len(reply)
        open(d + '/message-1.md', 'wb').write(out); open(d + '/sheet.md', 'wb').write(sheet); n += 1
print('second-reader folders built:', n)
