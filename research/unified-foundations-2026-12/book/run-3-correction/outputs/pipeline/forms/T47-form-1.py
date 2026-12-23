from datetime import date, timedelta
from harness_j import FormJ, run


def every(c, start, step):
    """start and every `step` days after it, inside the window"""
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def build():
    f = FormJ("T47", "2027-07-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last Friday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-07-01")
    f.add_series("B", "every 2 weeks on Friday, starting Friday 16 July 2027.",
                 lambda c: every(c, date(2027, 7, 16), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-07-16")
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 22 July 2027.",
                 lambda c: every(c, date(2027, 7, 22), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-07-22")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
