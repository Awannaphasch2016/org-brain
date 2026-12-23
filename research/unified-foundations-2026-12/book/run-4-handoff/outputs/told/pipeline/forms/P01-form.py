from datetime import date, timedelta
from harness_h import FormH, run


def move_events(inp, c):
    """R8: move each shared B date to the next free working day."""
    taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
    moved = []
    for d in inp["R4"]:
        n = d + timedelta(days=1)
        while n.weekday() >= 5 or n in c.holidays or n in taken:
            n += timedelta(days=1)
        if n > c.last:
            raise ValueError("a move leaves the window; series dates there are not known")
        taken.add(n)
        moved.append(n)
    return moved


def build():
    f = FormH("P01", "2027-03-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "the first Wednesday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 2 and d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1WE", rule_start="2027-03-01")
    f.add_series("B", "day 15 of each month.",
                 lambda c: [d for d in c.days if d.day == 15],
                 rule="FREQ=MONTHLY;BYMONTHDAY=15", rule_start="2027-03-01")
    f.add_series("C", "every 5 days, starting Monday 1 March 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 3, 1) and (d - date(2027, 3, 1)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-03-01")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.",
                 ["C", "B"], lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.",
                 ["C", "A"], lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.",
                 ["B"], lambda inp, c: [d for d in inp["B"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on "
                 "which C falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series B both fall, the B event is moved to the first "
                 "working day after it that is not a date of any series in this task and not a day already used "
                 "by an earlier move. List the new dates of the moved B events.",
                 ["R4", "A", "B", "C"], move_events)

    f.add_action("A1", "Send the series B figures to finance.", ["R2", "R3", "R6"])
    f.add_action("A2", "Approve the series B summary for the board.", ["R3", "R5"])
    f.add_action("A3", "Confirm the series A rota with the team.", ["R3", "R4", "R8"])
    f.add_action("A4", "Enter the series C schedule into the planning system.", ["R1", "R3", "R5"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
