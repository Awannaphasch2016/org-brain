from datetime import date, timedelta
from harness_j import FormJ, run


def is_working(d, c):
    # Sheet rule 2: Monday to Friday and not on the holiday list.
    return d.weekday() < 5 and d not in c.holidays


def every(c, start, step):
    # Sheet rules 5 and 6: the start date and every `step` days after it.
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def last_working_days(c):
    # Sheet rule 9. The window is made of whole months, so c.days holds every month in full.
    last = {}
    for d in c.days:
        if is_working(d, c):
            last[(d.year, d.month)] = d
    return list(last.values())


def build():
    f = FormJ("T16", "2027-04-01", "2027-09-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Tuesday, starting Tuesday 13 April 2027.",
                 lambda c: every(c, date(2027, 4, 13), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-04-13")
    f.add_series("B", "the last working day of each month.", last_working_days)
    f.add_series("C", "every 5 days, starting Friday 16 April 2027.",
                 lambda c: every(c, date(2027, 4, 16), 5),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-04-16")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 12 days, starting Friday 16 April 2027",
              lambda c: every(c, date(2027, 4, 16), 12),
              rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-04-16")
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if not is_working(d, c)])
    f.end_turn(2)


run(build)
