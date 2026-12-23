from datetime import date, timedelta
from harness_j import FormJ, run


def is_working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_working_day(y, m, c):
    d = date(y + m // 12, m % 12 + 1, 1) - timedelta(1)
    while not is_working(d, c):
        d -= timedelta(1)
    return d


def build():
    f = FormJ("T31", "2027-07-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last working day of each month.",
                 lambda c: [d for d in c.days if d == last_working_day(d.year, d.month, c)])
    f.add_series("B", "every Friday, starting Wednesday 14 July 2027.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and d >= date(2027, 7, 14)],
                 rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-07-14")
    f.add_series("C", "day 7 of each month.",
                 lambda c: [d for d in c.days if d.day == 7],
                 rule="FREQ=MONTHLY;BYMONTHDAY=7", rule_start="2027-07-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if not is_working(d, c)])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every Tuesday, starting Wednesday 14 July 2027.",
              lambda c: [d for d in c.days if d.weekday() == 1 and d >= date(2027, 7, 14)],
              rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-07-14")
    f.end_turn(2)


run(build)
