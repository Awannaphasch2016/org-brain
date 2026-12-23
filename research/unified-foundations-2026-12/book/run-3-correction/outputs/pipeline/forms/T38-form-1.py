from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T38", "2027-02-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Tuesday, starting Tuesday 16 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 16) and (d - date(2027, 2, 16)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-02-16")
    f.add_series("B", "every Tuesday, starting Friday 5 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 5) and d.weekday() == 1],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-02-05")
    f.add_series("C", "the third Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3MO", rule_start="2027-02-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
