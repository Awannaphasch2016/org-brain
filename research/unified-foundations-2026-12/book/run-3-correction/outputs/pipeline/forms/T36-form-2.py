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
    from datetime import timedelta
    f.correct("C", "day 27 of each month, not day 3 of each month.",
              lambda c: [d for d in c.days if d.day == 27],
              rule="FREQ=MONTHLY;BYMONTHDAY=27", rule_start="2027-06-01")
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.",
                 ["A", "C"], lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.",
                 ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.",
                 ["C"], lambda inp, c: [d for d in inp["C"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on "
                 "which A falls together with B? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))

    def moved(inp, c):
        taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
        out = []
        for d in inp["R4"]:
            n = d + timedelta(1)
            while n.weekday() >= 5 or n in c.holidays or n in taken or n in out:
                n += timedelta(1)
            out.append(n)
        return out
    f.add_result("R8", "On each date where series A and series C both fall, the C event is moved to the first "
                 "working day after it that is not a date of any series in this task and not a day already used "
                 "by an earlier move. List the new dates of the moved C events.",
                 ["R4", "A", "B", "C"], moved)
    f.end_turn(2)

run(build)
