# A made-up task, not one of the forty, to try the harness.
from datetime import timedelta
from harness import Form, run
def build():
    f = Form("TOY", "2027-01-01", "2027-02-28", holidays=["2027-01-01"])
    f.add_series("A", "every Monday", lambda f: [d for d in f.days if d.weekday() == 0])
    f.add_series("B", "every 7 days, starting 4 January", lambda f: [d for d in f.days if (d - f.days[3]).days % 7 == 0 and d >= f.days[3]])
    f.add_series("C", "day 1 of each month", lambda f: [d for d in f.days if d.day == 1])
    f.add_result("R1", "dates of A", ["A"], lambda inp, f: inp["A"])
    f.add_result("R2", "dates of B", ["B"], lambda inp, f: inp["B"])
    f.add_result("R3", "dates of C", ["C"], lambda inp, f: inp["C"])
    f.add_result("R4", "A and B both", ["A", "B"], lambda inp, f: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "how many in R4", ["R4"], lambda inp, f: len(inp["R4"]))
    f.end_turn(1)
    f.correct("B", "every 14 days, starting 4 January", lambda f: [d for d in f.days if (d - f.days[3]).days % 14 == 0 and d >= f.days[3]])
    f.add_result("R6", "C not working days", ["C"], lambda inp, f: [d for d in inp["C"] if d.weekday() > 4 or d in f.holidays])
    f.add_result("R7", "bad: reads A without saying so", ["C"], lambda inp, f: inp["A"]) if False else None
    f.end_turn(2)
run(build)
