from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T38", "2027-02-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Tuesday, starting Tuesday 16 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 16) and (d - date(2027, 2, 16)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-02-16")
    f.add_series("B", "every Tuesday, starting Friday 5 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 5) and d.weekday() == 1],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-02-05")
    f.add_series("C", "the third Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3MO", rule_start="2027-02-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 3 weeks on Thursday, starting Thursday 18 February 2027",
              lambda c: [d for d in c.days if d >= date(2027, 2, 18) and (d - date(2027, 2, 18)).days % 21 == 0],
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-02-18")
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series A fall in April 2027?", ["A"],
                 lambda inp, c: sum(1 for d in inp["A"] if (d.year, d.month) == (2027, 4)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on which "
                 "B falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))

    def moved(inp, c):
        taken, out = set(inp["A"]) | set(inp["B"]) | set(inp["C"]), []
        for d in sorted(inp["R4"]):
            new = next((x for x in c.days if x > d and x.weekday() < 5 and x not in c.holidays and x not in taken), None)
            if new is not None:
                taken.add(new)
                out.append(new)
        return out

    f.add_result("R8", "On each date where series B and series A both fall, the A event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved A events.", ["R4", "A", "B", "C"], moved)
    f.end_turn(2)

run(build)
