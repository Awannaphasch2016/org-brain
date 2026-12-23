from datetime import date, timedelta
from harness_j import FormJ, run


def build():
    f = FormJ("T12", "2027-02-01", "2027-07-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the third Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3MO", rule_start="2027-02-01")
    f.add_series("B", "every Monday, starting Sunday 14 February 2027",
                 lambda c: [d for d in c.days if d.weekday() == 0 and d >= date(2027, 2, 14)],
                 rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-02-14")
    f.add_series("C", "every Monday, starting Monday 15 February 2027",
                 lambda c: [d for d in c.days if d.weekday() == 0 and d >= date(2027, 2, 15)],
                 rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-02-15")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every Wednesday, starting Sunday 14 February 2027",
              lambda c: [d for d in c.days if d.weekday() == 2 and d >= date(2027, 2, 14)],
              rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-02-14")
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.",
                 ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.",
                 ["A", "C"], lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series B fall in May 2027?",
                 ["B"], lambda inp, c: sum(1 for d in inp["B"] if (d.year, d.month) == (2027, 5)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on which "
                 "A falls together with C? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))

    def moved(inp, c):
        taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
        out = []
        for d in inp["R4"]:
            n = d + timedelta(1)
            while n.weekday() >= 5 or n in c.holidays or n in taken:
                n += timedelta(1)
            taken.add(n)
            out.append(n)
        return out
    f.add_result("R8", "On each date where series A and series B both fall, the B event is moved to the first working day "
                 "after it that is not a date of any series in this task and not a day already used by an earlier move. "
                 "List the new dates of the moved B events.", ["R4", "A", "B", "C"], moved)
    f.end_turn(2)


run(build)
