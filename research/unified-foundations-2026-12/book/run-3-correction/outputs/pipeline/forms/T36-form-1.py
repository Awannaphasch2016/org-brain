from harness_j import FormJ, run

def build():
    f = FormJ("T36", "2027-06-01", "2027-09-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    # weekday(): Monday 0 ... Sunday 6
    f.add_series("A", "the first Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and 1 <= d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1TH", rule_start="2027-06-01")
    f.add_series("B", "the third Wednesday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 2 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3WE", rule_start="2027-06-01")
    f.add_series("C", "day 3 of each month.",
                 lambda c: [d for d in c.days if d.day == 3],
                 rule="FREQ=MONTHLY;BYMONTHDAY=3", rule_start="2027-06-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
