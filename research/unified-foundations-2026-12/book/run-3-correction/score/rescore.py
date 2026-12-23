# Run 3 post-hoc rescoring (Ivy). NOT SEALED; written after the outputs were read, and reported BESIDE the sealed score.
# Two parser changes only; every count, rule and line is the sealed score.py / scoreB.py / scoreJ.py, imported unchanged.
#  1. An answer line may not begin with a list bullet ('-', '>'). The instr arm was told (by Ivy's own sealed wording)
#     to note what each answer rests on, and its readers wrote '- R4: R1 and R3' after the answers; the sealed parser
#     took the last such line as the answer.
#  2. Text after ' FLAG:' is not part of the answer, in every class (the sealed parser stripped it only in class U).
import re, sys, os
sys.path.insert(0, sys.argv[1])
import score as S
S.LINE = re.compile(r"^[\s*_`]*R(\d+)[\s*_`]*:\s*(.*)$")
_norm = S.norm
S.norm = lambda kind, v: _norm(kind, None if v is None else re.split(r"(?i)\bFLAG\s*:", v)[0])
import scoreJ as SJ
SJ.ACT = re.compile(r"^[\s*_`]*A(\d+)[\s*_`]*:\s*[*_`]*\s*(REDO|KEEP)", re.I)
import scoreB as SB
SB.main(sys.argv[1], sys.argv[2]); print("=== CLASS J (16 tasks) ==="); SJ.main(os.path.join(sys.argv[1], "truthJ.json"), sys.argv[2])
