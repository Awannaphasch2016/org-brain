from datetime import date, timedelta
from harness import Form, run


def move_each(dates, blocked, holidays):
    """Each date goes to the first working day after it that is neither blocked nor already used."""
    used = []
    for d in sorted(dates):
        n = d + timedelta(1)
        while n.weekday() >= 5 or n in holidays or n in blocked or n in used:
            n += timedelta(1)
        used.append(n)
    return used


def build():
    f = Form("U02", "2027-06-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 0 and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1MO", rule_start="2027-06-01")
    f.add_series("B", "the last Monday of each month",
                 lambda c: [d for d in c.days if d.weekday() == 0 and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1MO", rule_start="2027-06-01")
    f.add_series("C", "every 2 weeks on Monday, starting Monday 21 June 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 21) and (d - date(2027, 6, 21)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-06-21")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["R1", "R3"],
                 lambda inp, c: [d for d in inp["R1"] if d in inp["R3"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["R1", "R2"],
                 lambda inp, c: [d for d in inp["R1"] if d in inp["R2"]])
    f.add_result("R6", "How many dates of series C fall in July 2027?", ["R3"],
                 lambda inp, c: sum(1 for d in inp["R3"] if (d.year, d.month) == (2027, 7)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which "
                 "A falls together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series A and series C both fall, the C event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved C events.", ["R4", "R1", "R2", "R3"],
                 lambda inp, c: move_each(inp["R4"], set(inp["R1"]) | set(inp["R2"]) | set(inp["R3"]), c.holidays))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
