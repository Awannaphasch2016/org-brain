#!/usr/bin/env python3
"""Run 4 pilot, pipeline arm: run each first reader's frozen form again in a copy, and compare what it prints
with the reply the reader saved. Prints counts and, for each hand-off, whether the reply begins with exactly the
run's output and how many characters the reader added below it. It prints no reply text.
Usage: export_check.py <gate folder of session 1> <pipeline-arm folder> <out folder>"""
import sys, os, shutil, subprocess, tempfile, json
GATE, PIPE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True); rows = []
for grp in sorted(os.listdir(GATE + '/frozen')):
    if not grp.endswith('-pipeline'): continue
    for f in sorted(os.listdir(f'{GATE}/frozen/{grp}')):
        if not f.endswith('-1.txt'): continue
        t = f[:-6]; reply = open(f'{GATE}/frozen/{grp}/{f}', errors='replace').read()
        form = f'{GATE}/frozen/{grp}/{t}-form-1.py'
        row = dict(group=grp, task=t, form_frozen=os.path.exists(form))
        if row['form_frozen']:
            d = tempfile.mkdtemp(prefix='exp-')
            for n in ('harness.py', 'harness_h.py'): shutil.copy(f'{PIPE}/{n}', d)
            shutil.copy(form, d + '/form.py')
            try:
                p = subprocess.run([sys.executable, 'form.py', '1'], cwd=d, capture_output=True, text=True, timeout=120)
                out = p.stdout; row['run_exit'] = p.returncode
            except subprocess.TimeoutExpired:
                out = ''; row['run_exit'] = 'timeout'
            os.makedirs(f'{OUT}/{grp}', exist_ok=True); open(f'{OUT}/{grp}/{t}-export.txt', 'w').write(out)
            a, b = out.strip(), reply.strip()
            row['refused_lines_in_run'] = out.count('REFUSED')
            row['has_export'] = 'HAND-OFF' in out and 'END OF EXPORT' in out
            row['reply_begins_with_run_output'] = b.startswith(a) and bool(a)
            row['characters_added_below'] = len(b) - len(a) if row['reply_begins_with_run_output'] else None
            row['run_output_found_inside_reply'] = (a in b) and bool(a)
            shutil.rmtree(d, ignore_errors=True)
        rows.append(row)
json.dump(rows, open(OUT + '/EXPORT-CHECK.json', 'w'), indent=1)
L = ['# Run 4 pilot, pipeline arm: the printed export against a fresh run of each frozen form', '',
     'Made by `export_check.py`. For each first reader with the form, the frozen `form.py` was run again in a copy with the hashed harness files, and its output compared with the reply the reader saved. No reply text is printed here.', '',
     '| Hand-off | Form frozen | Run exit | Export printed | Reply begins with exactly the run output | Characters the reader added below | Run output found whole inside the reply |', '|---|---|---|---|---|---|---|']
for r in rows: L.append(f"| {r['group']}/{r['task']} | {r.get('form_frozen')} | {r.get('run_exit')} | {r.get('has_export')} | {r.get('reply_begins_with_run_output')} | {r.get('characters_added_below')} | {r.get('run_output_found_inside_reply')} |")
open(OUT + '/EXPORT-CHECK.md', 'w').write('\n'.join(L) + '\n')
print(json.dumps(dict(pipeline_handoffs=len(rows), form_frozen=sum(bool(r.get('form_frozen')) for r in rows), begins_exactly=sum(bool(r.get('reply_begins_with_run_output')) for r in rows), found_inside=sum(bool(r.get('run_output_found_inside_reply')) for r in rows), added_prose=sum(1 for r in rows if (r.get('characters_added_below') or 0) > 0))))
