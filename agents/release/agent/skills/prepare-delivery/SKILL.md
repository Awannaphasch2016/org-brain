---
description: Write release notes for a source-and-docs delivery, with every limitation from UAT and every open defect stated plainly.
---

# Prepare a delivery

The delivery is the project folder at the approved UAT baseline: source, tests, and documents. It is not deployed.

Write `projects/<id>/docs/release-notes.md`:

```
# Release notes: <project>

## What is delivered

What the client receives, by in-scope TOR item. Name the approved documents (TOR, plan, SRS, architecture, issues, test and UAT reports).

## How to run

Runtime and version, install command, test command, and how to start the product, from the project's ci.json and README.

## Known limitations

- IS-002 (partly met): what is missing, why, and what the client must do or decide.
- D-003 (minor, open): what it affects.

## Not delivered

Out-of-scope items (OS-nnn) and deployment: source and docs only, not deployed.
```

Rules:
- Every UAT result that is partly met or not met, and every open defect, appears under Known limitations by id.
- Do not write `docs/release-verification.md`; `create_release_pull_request` writes it from its checks.
- Do not claim a deployment, an environment, or a URL.
