from datetime import date
from harness_j import FormJ, run


def every(c, start, step):
    """Dates in the window that are `start` or a whole number of `step` days after it."""
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def build():
    f = FormJ("T42", "2027-06-01", "2027-09-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 12 days, starting Wednesday 2 June 2027",
                 lambda c: every(c, date(2027, 6, 2), 12),
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-06-02")
    f.add_series("B", "every 3 weeks on Thursday, starting Thursday 10 June 2027",
                 lambda c: every(c, date(2027, 6, 10), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-06-10")
    f.add_series("C", "day 2 of each month",
                 lambda c: [d for d in c.days if d.day == 2],
                 rule="FREQ=MONTHLY;BYMONTHDAY=2", rule_start="2027-06-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series A fall in August 2027?", ["A"],
                 lambda inp, c: sum(1 for d in inp["A"] if (d.year, d.month) == (2027, 8)))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 3 weeks on Monday, starting Monday 14 June 2027",
              lambda c: every(c, date(2027, 6, 14), 21),
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=MO", rule_start="2027-06-14")
    f.end_turn(2)


run(build)
