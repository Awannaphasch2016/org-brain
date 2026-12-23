from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T32", "2027-04-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    # Monday is weekday 0, Wednesday 2, Friday 4
    f.add_series("A", "the third Wednesday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 2 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3WE", rule_start="2027-04-01")
    f.add_series("B", "every Friday, starting Wednesday 7 April 2027.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and d >= date(2027, 4, 7)],
                 rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-04-07")
    f.add_series("C", "every 12 days, starting Sunday 11 April 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 4, 11) and (d - date(2027, 4, 11)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-04-11")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
