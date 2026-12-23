from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]
MON, TUE, WED, THU, FRI, SAT, SUN = range(7)

def every(c, n, start):
    """start and every n days after it, within the window"""
    return [d for d in c.days if d >= start and (d - start).days % n == 0]

def nth(c, k, weekday):
    """the k-th given weekday of each month"""
    return [d for d in c.days if d.weekday() == weekday and (d.day - 1) // 7 + 1 == k]

def build():
    f = FormJ("T08", "2027-05-01", "2027-10-31", holidays=HOLIDAYS)
    f.add_series("A", "the third Friday of each month.",
                 lambda c: nth(c, 3, FRI), rule="FREQ=MONTHLY;BYDAY=3FR", rule_start="2027-05-01")
    f.add_series("B", "every 10 days, starting Thursday 13 May 2027.",
                 lambda c: every(c, 10, date(2027, 5, 13)), rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-05-13")
    f.add_series("C", "every 2 weeks on Friday, starting Friday 21 May 2027.",
                 lambda c: every(c, 14, date(2027, 5, 21)), rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-05-21")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
