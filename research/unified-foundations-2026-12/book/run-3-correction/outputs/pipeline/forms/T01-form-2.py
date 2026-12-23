from datetime import date

from harness_j import FormJ, run


def build():
    f = FormJ("T01", "2027-07-01", "2027-12-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the third Tuesday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 1 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3TU", rule_start="2027-07-01")
    f.add_series("B", "every 2 weeks on Tuesday, starting Tuesday 20 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 20) and (d - date(2027, 7, 20)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-07-20")
    f.add_series("C", "every 2 weeks on Wednesday, starting Wednesday 21 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 21) and (d - date(2027, 7, 21)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-07-21")
    f.add_series("D", "the third Tuesday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 1 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3TU", rule_start="2027-07-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List every date of series D in the window.", ["D"], lambda inp, c: inp["D"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("D", "the first Tuesday of each month, not the third Tuesday of each month.",
              lambda c: [d for d in c.days if d.weekday() == 1 and 1 <= d.day <= 7],
              rule="FREQ=MONTHLY;BYDAY=1TU", rule_start="2027-07-01")
    f.end_turn(2)


run(build)
