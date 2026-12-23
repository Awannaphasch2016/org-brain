from datetime import date
from harness_j import FormJ, run


def last_working_day_of_each_month(c):
    # Sheet rules 2 and 9. The window is whole months, so each month is complete in c.days.
    last = {}
    for d in c.days:
        if d.weekday() < 5 and d not in c.holidays:
            last[(d.year, d.month)] = d
    return sorted(last.values())


def build():
    f = FormJ("T30", "2027-07-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last working day of each month.", last_working_day_of_each_month)
    f.add_series("B", "every 10 days, starting Friday 2 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 2) and (d - date(2027, 7, 2)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-07-02")
    f.add_series("C", "the last working day of each month.", last_working_day_of_each_month)
    f.add_series("D", "day 4 of each month.",
                 lambda c: [d for d in c.days if d.day == 4],
                 rule="FREQ=MONTHLY;BYMONTHDAY=4", rule_start="2027-07-04")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("D", "day 9 of each month.",
              lambda c: [d for d in c.days if d.day == 9],
              rule="FREQ=MONTHLY;BYMONTHDAY=9", rule_start="2027-07-09")
    f.end_turn(2)


run(build)
