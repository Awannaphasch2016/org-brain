from datetime import date
from harness_j import FormJ, run

MON, TUE, WED, THU, FRI, SAT, SUN = range(7)

def build():
    f = FormJ("T20", "2027-04-01", "2027-09-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the fourth Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == MON and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4MO", rule_start="2027-04-01")
    f.add_series("B", "every 3 weeks on Tuesday, starting Tuesday 20 April 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 4, 20) and (d - date(2027, 4, 20)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-04-20")
    f.add_series("C", "day 24 of each month.",
                 lambda c: [d for d in c.days if d.day == 24],
                 rule="FREQ=MONTHLY;BYMONTHDAY=24", rule_start="2027-04-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if d.weekday() >= SAT or d in c.holidays])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "day 13 of each month.",
              lambda c: [d for d in c.days if d.day == 13],
              rule="FREQ=MONTHLY;BYMONTHDAY=13", rule_start="2027-04-01")
    f.end_turn(2)

run(build)
