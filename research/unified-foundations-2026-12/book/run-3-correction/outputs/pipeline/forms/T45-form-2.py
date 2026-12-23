from datetime import date, timedelta
from harness_j import FormJ, run


def is_working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def moved(collisions, taken_series, c):
    """Each collision, in order, goes to the first later working day that is on no series and not already used."""
    used = []
    for d in sorted(collisions):
        n = d + timedelta(1)
        while not is_working(n, c) or n in taken_series or n in used:
            n += timedelta(1)
        used.append(n)
    return used


def build():
    f = FormJ("T45", "2027-01-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 10 days, starting Monday 11 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 11) and (d - date(2027, 1, 11)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-01-11")
    f.add_series("B", "every Tuesday, starting Thursday 14 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 14) and d.weekday() == 1],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-01-14")
    f.add_series("C", "the third Friday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3FR", rule_start="2027-01-01")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if not is_working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on which A falls "
                 "together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series A and series B both fall, the B event is moved to the first working day "
                 "after it that is not a date of any series in this task and not a day already used by an earlier move. "
                 "List the new dates of the moved B events.", ["R4", "A", "B", "C"],
                 lambda inp, c: moved(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 15 days, starting Monday 11 January 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 1, 11) and (d - date(2027, 1, 11)).days % 15 == 0],
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-01-11")
    f.end_turn(2)


run(build)
