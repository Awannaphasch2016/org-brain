# A made-up task, not one of the pilot's, to try the addendum.
from harness_h import FormH, run
def build():
    f = FormH("TOYH", "2027-01-01", "2027-02-28", holidays=["2027-01-01"])
    f.add_series("A", "every Monday", lambda c: [d for d in c.days if d.weekday() == 0])
    f.add_series("B", "every 7 days, starting 4 January", lambda c: [d for d in c.days if (d - c.days[3]).days % 7 == 0 and d >= c.days[3]])
    f.add_result("R1", "dates of A", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "A and B both", ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R3", "how many in R2", ["R2"], lambda inp, c: len(inp["R2"]))
    f.add_action("A1", "Send the series A figures to finance.", ["R3"])
    f.add_action("A2", "Approve the series B summary.", ["R1"])
    f.end_turn(1)
run(build)
