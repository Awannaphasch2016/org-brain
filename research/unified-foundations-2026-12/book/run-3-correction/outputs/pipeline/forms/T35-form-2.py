from datetime import date, timedelta
from harness_j import FormJ, run


def is_working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def every(c, start, step):
    s = date.fromisoformat(start)
    return [d for d in c.days if d >= s and (d - s).days % step == 0]


def last_working_days(c):
    last = {}
    for d in c.days:                      # the window is made of whole months
        if is_working(d, c):
            last[(d.year, d.month)] = d
    return list(last.values())


def build():
    f = FormJ("T35", "2027-06-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Wednesday, starting Wednesday 2 June 2027.",
                 lambda c: every(c, "2027-06-02", 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=WE", rule_start="2027-06-02")
    f.add_series("B", "every 15 days, starting Saturday 19 June 2027.",
                 lambda c: every(c, "2027-06-19", 15),
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-06-19")
    f.add_series("C", "the last Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1TH", rule_start="2027-06-01")
    f.add_series("D", "the last working day of each month.", last_working_days)
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("D", "the last Friday of each month",
              lambda c: [d for d in c.days if d.weekday() == 4 and (d + timedelta(7)).month != d.month],
              rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-06-01")
    f.end_turn(2)


run(build)
