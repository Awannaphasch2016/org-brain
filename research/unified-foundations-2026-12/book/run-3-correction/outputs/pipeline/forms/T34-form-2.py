from datetime import date, timedelta
from harness_j import FormJ, run

MON, WED = 0, 2


def build():
    f = FormJ("T34", "2027-01-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 12 days, starting Sunday 17 January 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 17) and (d - date(2027, 1, 17)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-01-17")
    f.add_series("B", "every Wednesday, starting Sunday 17 January 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 17) and d.weekday() == WED],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-01-17")
    f.add_series("C", "every 2 weeks on Monday, starting Monday 18 January 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 18) and (d - date(2027, 1, 18)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-01-18")
    f.add_series("D", "the third Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == MON and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3MO", rule_start="2027-01-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 2 weeks on Tuesday, starting Tuesday 19 January 2027",
              lambda c: [d for d in c.days if d >= date(2027, 1, 19) and (d - date(2027, 1, 19)).days % 14 == 0],
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-01-19")
    f.end_turn(2)


run(build)
