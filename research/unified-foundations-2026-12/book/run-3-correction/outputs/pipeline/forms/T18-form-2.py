from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T18", "2027-02-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the first Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 1 <= d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1MO", rule_start="2027-02-01")
    f.add_series("B", "every 3 weeks on Friday, starting Friday 26 February 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 26) and (d - date(2027, 2, 26)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-02-26")
    f.add_series("C", "every 5 days, starting Sunday 14 February 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 14) and (d - date(2027, 2, 14)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-02-14")
    f.add_series("D", "every 3 weeks on Wednesday, starting Wednesday 10 February 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 10) and (d - date(2027, 2, 10)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=WE", rule_start="2027-02-10")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 3 weeks on Tuesday, starting Tuesday 2 March 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 3, 2) and (d - date(2027, 3, 2)).days % 21 == 0],
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-03-02")
    f.end_turn(2)

run(build)
