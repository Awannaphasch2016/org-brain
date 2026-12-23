from datetime import date

from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]


def every_n_days(c, start, n):
    """The start date and every n days after it, within the window."""
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def build():
    f = FormJ("T11", "2027-05-01", "2027-10-31", holidays=HOLIDAYS)
    f.add_series("A", "the second Wednesday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 2 and 8 <= d.day <= 14],
                 rule="FREQ=MONTHLY;BYDAY=2WE", rule_start="2027-05-01")
    f.add_series("B", "every 2 weeks on Tuesday, starting Tuesday 4 May 2027",
                 lambda c: every_n_days(c, date(2027, 5, 4), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-05-04")
    f.add_series("C", "every 15 days, starting Sunday 16 May 2027",
                 lambda c: every_n_days(c, date(2027, 5, 16), 15),
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-05-16")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
