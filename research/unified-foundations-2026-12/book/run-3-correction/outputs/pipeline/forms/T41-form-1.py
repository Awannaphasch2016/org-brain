from datetime import date, timedelta
from harness_j import FormJ, run

FRI = 4


def build():
    f = FormJ("T41", "2027-01-01", "2027-05-31",
              holidays=["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
                        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Friday, starting Sunday 17 January 2027",
                 lambda c: [d for d in c.days if d.weekday() == FRI and d >= date(2027, 1, 17)],
                 rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-01-17")
    f.add_series("B", "the last Friday of each month",
                 lambda c: [d for d in c.days if d.weekday() == FRI and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-01-01")
    f.add_series("C", "day 21 of each month",
                 lambda c: [d for d in c.days if d.day == 21],
                 rule="FREQ=MONTHLY;BYMONTHDAY=21", rule_start="2027-01-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
