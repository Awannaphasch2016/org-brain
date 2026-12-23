from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]
MON, TUE, WED, THU, FRI, SAT, SUN = range(7)

def build():
    f = FormJ("T46", "2027-05-01", "2027-09-30", holidays=HOLIDAYS)
    f.add_series("A", "every Wednesday, starting Sunday 16 May 2027",
                 lambda c: [d for d in c.days if d.weekday() == WED and d >= date(2027, 5, 16)],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-05-16")
    f.add_series("B", "every 2 weeks on Friday, starting Friday 7 May 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 5, 7) and (d - date(2027, 5, 7)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-05-07")
    f.add_series("C", "every Friday, starting Monday 17 May 2027",
                 lambda c: [d for d in c.days if d.weekday() == FRI and d >= date(2027, 5, 17)],
                 rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-05-17")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 2 weeks on Monday, starting Monday 10 May 2027",
              lambda c: [d for d in c.days if d >= date(2027, 5, 10) and (d - date(2027, 5, 10)).days % 14 == 0],
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-05-10")
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series A fall in June 2027?", ["A"],
                 lambda inp, c: sum(1 for d in inp["A"] if (d.year, d.month) == (2027, 6)))
    f.end_turn(2)

run(build)
