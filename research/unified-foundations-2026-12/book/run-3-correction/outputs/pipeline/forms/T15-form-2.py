from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T15", "2027-01-01", "2027-04-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 12 days, starting Friday 8 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 8) and (d - date(2027, 1, 8)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-01-08")
    f.add_series("B", "the fourth Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4TH", rule_start="2027-01-01")
    f.add_series("C", "every 3 weeks on Friday, starting Friday 15 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 15) and (d - date(2027, 1, 15)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-01-15")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "the third Thursday of each month, not the fourth Thursday of each month.",
              lambda c: [d for d in c.days if d.weekday() == 3 and 15 <= d.day <= 21],
              rule="FREQ=MONTHLY;BYDAY=3TH", rule_start="2027-01-01")
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series C fall in April 2027?", ["C"],
                 lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 4)))
    f.end_turn(2)

run(build)
