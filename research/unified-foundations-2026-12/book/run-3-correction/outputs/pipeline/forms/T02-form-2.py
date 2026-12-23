from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T02", "2027-03-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Thursday, starting Saturday 20 March 2027",
                 lambda c: [d for d in c.days if d.weekday() == 3 and d >= date(2027, 3, 20)],
                 rule="FREQ=WEEKLY;BYDAY=TH", rule_start="2027-03-20")
    f.add_series("B", "the fourth Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4MO", rule_start="2027-03-01")
    f.add_series("C", "every 12 days, starting Thursday 11 March 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 3, 11) and (d - date(2027, 3, 11)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-03-11")
    f.add_series("D", "the first Wednesday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 2 and d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1WE", rule_start="2027-03-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 15 days, starting Thursday 11 March 2027",
              lambda c: [d for d in c.days if d >= date(2027, 3, 11) and (d - date(2027, 3, 11)).days % 15 == 0],
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-03-11")
    f.end_turn(2)

run(build)
