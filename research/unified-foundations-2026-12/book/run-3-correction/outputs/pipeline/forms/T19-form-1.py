from harness_j import FormJ, run

def is_working(d, c):
    return d.weekday() < 5 and d not in c.holidays

def last_working_days(c):
    # the window is made of whole months, so every month is seen in full
    last = {}
    for d in c.days:
        if is_working(d, c):
            last[(d.year, d.month)] = d
    return sorted(last.values())

def build():
    f = FormJ("T19", "2027-06-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the fourth Friday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 4 and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4FR", rule_start="2027-06-01")
    f.add_series("B", "day 27 of each month",
                 lambda c: [d for d in c.days if d.day == 27],
                 rule="FREQ=MONTHLY;BYMONTHDAY=27", rule_start="2027-06-01")
    f.add_series("C", "the last working day of each month", last_working_days)
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
