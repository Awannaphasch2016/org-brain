from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]

MON, TUE, WED, THU, FRI, SAT, SUN = range(7)


def every_n_days(c, n, start):
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def every_weekday(c, weekday, start):
    return [d for d in c.days if d >= start and d.weekday() == weekday]


def is_working(d, c):
    return d.weekday() < SAT and d not in c.holidays


def build():
    f = FormJ("T04", "2027-03-01", "2027-08-31", holidays=HOLIDAYS)
    f.add_series("A", "every 5 days, starting Thursday 4 March 2027.",
                 lambda c: every_n_days(c, 5, date(2027, 3, 4)),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-03-04")
    f.add_series("B", "every 3 weeks on Friday, starting Friday 19 March 2027.",
                 lambda c: every_n_days(c, 21, date(2027, 3, 19)),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-03-19")
    f.add_series("C", "every Tuesday, starting Sunday 14 March 2027.",
                 lambda c: every_weekday(c, TUE, date(2027, 3, 14)),
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-03-14")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if not is_working(d, c)])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every Monday, starting Sunday 14 March 2027.",
              lambda c: every_weekday(c, MON, date(2027, 3, 14)),
              rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-03-14")
    f.end_turn(2)


run(build)
