from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T21", "2027-06-01", "2027-09-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "day 10 of each month.",
                 lambda c: [d for d in c.days if d.day == 10],
                 rule="FREQ=MONTHLY;BYMONTHDAY=10", rule_start="2027-06-01")
    f.add_series("B", "day 6 of each month.",
                 lambda c: [d for d in c.days if d.day == 6],
                 rule="FREQ=MONTHLY;BYMONTHDAY=6", rule_start="2027-06-01")
    f.add_series("C", "every 10 days, starting Tuesday 1 June 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 6, 1) and (d - date(2027, 6, 1)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-06-01")
    f.add_series("D", "every 3 weeks on Friday, starting Friday 25 June 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 6, 25) and (d - date(2027, 6, 25)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-06-25")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 5 days, starting Tuesday 1 June 2027.",
              lambda c: [d for d in c.days
                         if d >= date(2027, 6, 1) and (d - date(2027, 6, 1)).days % 5 == 0],
              rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-06-01")
    f.end_turn(2)

run(build)
