from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]
THU = 3  # date.weekday(): Monday is 0


def build():
    f = FormJ("T09", "2027-05-01", "2027-08-31", holidays=HOLIDAYS)
    f.add_series("A", "the fourth Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == THU and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4TH", rule_start="2027-05-01")
    f.add_series("B", "day 2 of each month.",
                 lambda c: [d for d in c.days if d.day == 2],
                 rule="FREQ=MONTHLY;BYMONTHDAY=2", rule_start="2027-05-01")
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 6 May 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 5, 6) and (d - date(2027, 5, 6)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-05-06")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if d.weekday() >= 5 or d in c.holidays])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 3 weeks on Monday, starting Monday 10 May 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 5, 10) and (d - date(2027, 5, 10)).days % 21 == 0],
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=MO", rule_start="2027-05-10")
    f.end_turn(2)


run(build)
