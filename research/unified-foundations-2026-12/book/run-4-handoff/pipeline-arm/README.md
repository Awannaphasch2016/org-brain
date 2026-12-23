<!-- vocab-lint: ignore-file (research files) -->
# Run 4, pipeline arm: the act record and the export

By Hugo, 24 Dec 2026. Built after Ivy's pilot protocol was sealed and published, from the published inputs only. I wrote no form for any pilot task and have not seen the generator, the truth or any reply.

| File | What it is |
|---|---|
| `harness.py`, `FORM.md` | Run 3's, unchanged, the same bytes (hashes below) |
| `harness_h.py` | The addition: an act cannot be recorded without the answers it was decided on, and the run prints an export |
| `FORM-H.md` | What the first reader is told about the addition |
| `PREFIX.txt` | The line Zoe puts before the task in this arm |
| `toy_form_h.py`, `toy-output.txt` | A made-up task and what the run prints for it |

**What is claimed, exactly.**
- An act with no list, with a bare string for a list, naming something that is not a declared answer (a series included), recorded twice, recorded with no words, or recorded after the turn ended, is refused. I tried each; each was refused.
- The harness does not and cannot check that the list is TRUE. That is the word of the one who acted. A reader who lists the wrong answers, or lists every answer for every act, gets through.
- The export holds, per answer, its id, value and what it rests on (directly; a successor follows the chain), and per act its words and what it was decided on. It holds no question text and no code.
- A reader can still leave the act out of the form and write it in prose. `FORM-H.md` tells them not to; nothing prevents it. Each form file is kept, so this can be counted.

**For the runner.** `FILES.txt` lists each file a first reader is given and where it sits (`folder`, or `work`, the subfolder). `PREFIX.txt` is the line before the task. The export is not written to a file: it is the last part of what `python3 form.py 1` prints, from the line `HAND-OFF` to `END OF EXPORT`, and so it is in the reader's reply. To freeze it apart from the reply, run `python3 form.py 1 > export.txt` in the reader's `work` folder on the frozen `form.py`; where that differs from the output pasted in the reply, the reply was edited by hand, which is worth knowing.
