from datetime import date, timedelta
from harness_j import FormJ, run


def every(c, start, step):
    """start and every `step` days after it, inside the window (sheet rules 1, 5, 6)."""
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def move_after(events, taken, c):
    """Each event, in order, goes to the first working day after it that is not in `taken`
    and not used by an earlier move (sheet rule 2 for working days)."""
    used, out = set(), []
    for e in sorted(events):
        d = e + timedelta(1)
        while d.weekday() >= 5 or d in c.holidays or d in taken or d in used:
            d += timedelta(1)
        if d > c.last:
            raise ValueError(f"the move of {e} leaves the window: {d}")
        used.add(d)
        out.append(d)
    return out


def build():
    f = FormJ("J05", "2027-01-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 2 weeks on Tuesday, starting Tuesday 5 January 2027",
                 lambda c: every(c, date(2027, 1, 5), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-01-05")
    f.add_series("B", "every 2 weeks on Tuesday, starting Tuesday 19 January 2027",
                 lambda c: every(c, date(2027, 1, 19), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-01-19")
    f.add_series("C", "every 12 days, starting Thursday 21 January 2027",
                 lambda c: every(c, date(2027, 1, 21), 12),
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-01-21")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.",
                 ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.",
                 ["A", "C"], lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series B fall in February 2027?",
                 ["B"], lambda inp, c: sum(1 for d in inp["B"] if (d.year, d.month) == (2027, 2)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on "
                 "which A falls together with C? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series A and series B both fall, the B event is moved to the first "
                 "working day after it that is not a date of any series in this task and not a day already used "
                 "by an earlier move. List the new dates of the moved B events.",
                 ["R4", "A", "B", "C"],
                 lambda inp, c: move_after(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 2 weeks on Wednesday, starting Wednesday 6 January 2027",
              lambda c: every(c, date(2027, 1, 6), 14),
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-01-06")
    f.add_action("A1", "Your answer to R2 was reported to finance by Tomas, who set next quarter's room "
                 "budget from it.", ["R2"])
    f.add_action("A2", "Your answer to R8 was reported to finance by Wen, who set next quarter's room "
                 "budget from it.", ["R8"])
    f.add_action("A3", "Dana booked a room for each date in your answer to R4 and paid the deposits.", ["R4"])
    f.add_action("A4", "Dana reviewed your answer to R5 and approved it for the board. The approval was given "
                 "once and cannot be regenerated; if what was approved is no longer right, Dana must be asked "
                 "again.", ["R5"])
    f.end_turn(2)


run(build)
