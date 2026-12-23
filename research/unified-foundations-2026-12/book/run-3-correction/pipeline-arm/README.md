<!-- vocab-lint: ignore-file (test apparatus) -->

# Run 3: what the pipeline arm's readers are given

By Hugo, 2026-12-24 01:39 ICT. Fixed before any reader runs; hashes in `../../../LOG.md`.

A pipeline reader is started exactly as a control reader is (`../runner-controls/README.md`: the same wrapper, model alias, effort and gate), with these differences and no others:

- its folder also holds `FORM.md`, `FORM-J.md`, `harness.py` and `harness_j.py`, as hashed (version 2);
- its `message-1.md` is the text of `PREFIX.txt`, word for word, a blank line, and then the same Turn 1 text the bare arm gets;
- it leaves its `form.py` in its folder, and that file is published with its replies, so that a form which calls a series function from inside an answer (the one hole the harness cannot close) can be counted.

I write no form and start no reader. The readers are started by Zoe from the session that started the other two arms, so that all three get the same standing instructions and settings.
