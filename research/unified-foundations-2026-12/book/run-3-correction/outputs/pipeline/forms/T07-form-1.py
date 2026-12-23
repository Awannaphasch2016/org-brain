from datetime import date, timedelta
from harness_j import FormJ, run

HOL = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
       "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]

def build():
    f = FormJ("T07", "2027-03-01", "2027-08-31", holidays=HOL)
    f.add_series("A", "day 19 of each month",
                 lambda c: [d for d in c.days if d.day == 19],
                 rule="FREQ=MONTHLY;BYMONTHDAY=19", rule_start="2027-03-01")
    f.add_series("B", "every Wednesday, starting Saturday 20 March 2027",
                 lambda c: [d for d in c.days if d.weekday() == 2 and d >= date(2027, 3, 20)],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-03-20")
    f.add_series("C", "every 12 days, starting Monday 15 March 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 3, 15) and (d - date(2027, 3, 15)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-03-15")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
