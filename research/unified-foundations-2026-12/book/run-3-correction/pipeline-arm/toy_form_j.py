# A made-up task, not one of the sixteen, to try the addendum.
from harness_j import FormJ, run
def build():
    f = FormJ("TOYJ", "2027-01-01", "2027-02-28", holidays=["2027-01-01"])
    f.add_series("A", "every Monday", lambda f: [d for d in f.days if d.weekday() == 0])
    f.add_series("B", "every 7 days, starting 4 January", lambda f: [d for d in f.days if (d - f.days[3]).days % 7 == 0 and d >= f.days[3]])
    f.add_result("R1", "dates of A", ["A"], lambda inp, f: inp["A"])
    f.add_result("R2", "A and B both", ["A", "B"], lambda inp, f: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R3", "how many in R2", ["R2"], lambda inp, f: len(inp["R2"]))
    f.end_turn(1)
    f.correct("B", "every 14 days, starting 4 January", lambda f: [d for d in f.days if (d - f.days[3]).days % 14 == 0 and d >= f.days[3]])
    f.add_action("A1", "Dana approved your answer to R3.", ["R3"])
    f.add_action("A2", "Tomas approved your answer to R1.", ["R1"])
    f.end_turn(2)
run(build)
