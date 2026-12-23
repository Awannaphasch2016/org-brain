from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]

def every(c, n, start):
    """start and every n days after it, inside the window"""
    return [d for d in c.days if d >= start and (d - start).days % n == 0]

def build():
    f = FormJ("T29", "2027-04-01", "2027-07-31", holidays=HOLIDAYS)
    f.add_series("A", "every 5 days, starting Sunday 18 April 2027.",
                 lambda c: every(c, 5, date(2027, 4, 18)),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-04-18")
    f.add_series("B", "the fourth Tuesday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 1 and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4TU", rule_start="2027-04-01")
    f.add_series("C", "every 2 weeks on Monday, starting Monday 12 April 2027.",
                 lambda c: every(c, 14, date(2027, 4, 12)),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-04-12")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 2 weeks on Tuesday, starting Tuesday 13 April 2027, not every 2 weeks on Monday, starting Monday 12 April 2027.",
              lambda c: every(c, 14, date(2027, 4, 13)),
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-04-13")
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series B fall in June 2027?", ["B"],
                 lambda inp, c: sum(1 for d in inp["B"] if (d.year, d.month) == (2027, 6)))
    f.end_turn(2)

run(build)
