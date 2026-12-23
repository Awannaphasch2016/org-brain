from datetime import date

from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def build():
    f = FormJ("T37", "2027-02-01", "2027-07-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "day 22 of each month",
                 lambda c: [d for d in c.days if d.day == 22],
                 rule="FREQ=MONTHLY;BYMONTHDAY=22", rule_start="2027-02-01")
    f.add_series("B", "every 15 days, starting Tuesday 2 February 2027",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 2, 2) and (d - date(2027, 2, 2)).days % 15 == 0],
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-02-02")
    f.add_series("C", "day 2 of each month",
                 lambda c: [d for d in c.days if d.day == 2],
                 rule="FREQ=MONTHLY;BYMONTHDAY=2", rule_start="2027-02-01")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.",
                 ["R2", "R3"], lambda inp, c: [d for d in inp["R2"] if d in inp["R3"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.",
                 ["R2", "R1"], lambda inp, c: [d for d in inp["R2"] if d in inp["R1"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.",
                 ["R3"], lambda inp, c: [d for d in inp["R3"] if not working(d, c)])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "day 9 of each month, not day 2 of each month",
              lambda c: [d for d in c.days if d.day == 9],
              rule="FREQ=MONTHLY;BYMONTHDAY=9", rule_start="2027-02-01")
    f.end_turn(2)


run(build)
