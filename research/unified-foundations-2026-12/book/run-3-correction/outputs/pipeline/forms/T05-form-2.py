from datetime import date, timedelta
from harness_j import FormJ, run

def build():
    f = FormJ("T05", "2027-01-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 10 days, starting Saturday 2 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 2) and (d - date(2027, 1, 2)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-01-02")
    f.add_series("B", "the first Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and 1 <= d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1TH", rule_start="2027-01-01")
    f.add_series("C", "every 5 days, starting Friday 1 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 1) and (d - date(2027, 1, 1)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-01-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if d.weekday() >= 5 or d in c.holidays])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 5 days, starting Saturday 2 January 2027, not every 10 days, starting Saturday 2 January 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 1, 2) and (d - date(2027, 1, 2)).days % 5 == 0],
              rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-01-02")
    f.end_turn(2)

run(build)
