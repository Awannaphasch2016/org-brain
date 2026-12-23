from datetime import date

from harness_j import FormJ, run


def build():
    f = FormJ("T13", "2027-06-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the second Friday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and 8 <= d.day <= 14],
                 rule="FREQ=MONTHLY;BYDAY=2FR", rule_start="2027-06-01")
    f.add_series("B", "every 10 days, starting Friday 4 June 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 4) and (d - date(2027, 6, 4)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-06-04")
    f.add_series("C", "every 2 weeks on Friday, starting Friday 18 June 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 18) and (d - date(2027, 6, 18)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-06-18")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
