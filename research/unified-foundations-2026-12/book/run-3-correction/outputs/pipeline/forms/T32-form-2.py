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
    f.correct("C", "every 15 days, starting Sunday 11 April 2027",
              lambda c: [d for d in c.days if d >= date(2027, 4, 11) and (d - date(2027, 4, 11)).days % 15 == 0],
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-04-11")
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which B "
                       "falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))

    def moved(inp, c):
        used = []
        for d in sorted(inp["R4"]):
            # next() fails loudly if no free working day is left inside the window
            used.append(next(x for x in c.days if x > d and x.weekday() < 5 and x not in c.holidays
                             and x not in inp["A"] and x not in inp["B"] and x not in inp["C"] and x not in used))
        return used
    f.add_result("R8", "On each date where series B and series C both fall, the C event is moved to the first working day "
                       "after it that is not a date of any series in this task and not a day already used by an earlier "
                       "move. List the new dates of the moved C events.", ["R4", "A", "B", "C"], moved)
    f.end_turn(2)

run(build)
