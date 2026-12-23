from datetime import date
from harness_j import FormJ, run


def every(c, start, step):
    """start and every `step` days after it, inside the window."""
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def last_working_days(c):
    """The last Monday-to-Friday non-holiday of each month (the window holds whole months)."""
    last = {}
    for d in c.days:
        if d.weekday() < 5 and d not in c.holidays:
            last[(d.year, d.month)] = d
    return list(last.values())


def build():
    f = FormJ("T39", "2027-03-01", "2027-07-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last working day of each month.", last_working_days)
    f.add_series("B", "every 10 days, starting Saturday 6 March 2027.",
                 lambda c: every(c, date(2027, 3, 6), 10),
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-03-06")
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 11 March 2027.",
                 lambda c: every(c, date(2027, 3, 11), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-03-11")
    f.add_series("D", "every 2 weeks on Monday, starting Monday 15 March 2027.",
                 lambda c: every(c, date(2027, 3, 15), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-03-15")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 15 days, starting Saturday 6 March 2027.",
              lambda c: every(c, date(2027, 3, 6), 15),
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-03-06")
    f.end_turn(2)


run(build)
