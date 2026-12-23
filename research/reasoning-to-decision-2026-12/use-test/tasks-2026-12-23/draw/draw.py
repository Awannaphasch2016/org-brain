#!/usr/bin/env python3
"""List the candidates of the draw and put them in the drawn order.

Usage: python3 draw.py <output.tsv>
Needs `gh` signed in to GitHub. Reads only.
"""
import hashlib, json, subprocess, sys

REPO = "Awannaphasch2016/org-brain"
SEED = "20261223"
START, END = "2026-12-15T00:00:00Z", "2026-12-23T00:00:00Z"

def pages(path):
    n = 1
    while True:
        sep = "&" if "?" in path else "?"
        out = subprocess.run(["gh", "api", f"repos/{REPO}/{path}{sep}per_page=100&page={n}"],
                             check=True, capture_output=True, text=True).stdout
        rows = json.loads(out)
        if not rows:
            return
        yield from rows
        n += 1

items = []
for p in pages("pulls?state=closed"):
    if p["merged_at"] and START <= p["merged_at"] < END:
        items.append((f"pr:{p['number']}", p["merged_at"], p["html_url"], p["title"]))
for c in pages(f"issues/comments?since={START}&sort=created&direction=asc"):
    if START <= c["created_at"] < END and c["user"]["type"] != "Bot":
        first = " ".join(c["body"].split())[:90]
        items.append((f"comment:{c['id']}", c["created_at"], c["html_url"], first))
items = {i[0]: i for i in items}.values()
ranked = sorted(items, key=lambda i: hashlib.sha256(f"{SEED}:{i[0]}".encode()).hexdigest())
with open(sys.argv[1], "w") as f:
    f.write("order\tkey\ttime\turl\ttitle or first words\n")
    for n, i in enumerate(ranked, 1):
        f.write("\t".join([str(n), *[x.replace("\t", " ") for x in i]]) + "\n")
prs = sum(k[0].startswith("pr:") for k in ranked)
print(f"{len(ranked)} candidates: {prs} pull requests, {len(ranked) - prs} comments")
