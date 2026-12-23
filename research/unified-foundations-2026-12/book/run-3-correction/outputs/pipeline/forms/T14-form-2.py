from datetime import date, timedelta
from harness_j import FormJ, run


def is_working_day(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    last = {}
    for d in c.days:
        if is_working_day(d, c):
            last[(d.year, d.month)] = d
    return sorted(last.values())


def build():
    f = FormJ("T14", "2027-07-01", "2027-12-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Friday, starting Saturday 17 July 2027.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and d >= date(2027, 7, 17)],
                 rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-07-17")
    f.add_series("B", "every 3 weeks on Friday, starting Friday 2 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 2) and (d - date(2027, 7, 2)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-07-02")
    f.add_series("C", "the last working day of each month.", last_working_days)
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "the last Friday of each month, not the last working day of each month.",
              lambda c: [d for d in c.days if d.weekday() == 4 and (d + timedelta(7)).month != d.month],
              rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-07-01")
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if not is_working_day(d, c)])
    f.end_turn(2)


run(build)
