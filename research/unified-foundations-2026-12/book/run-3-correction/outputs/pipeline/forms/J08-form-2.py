from datetime import date, timedelta
from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def move(events, taken, c):
    """Each event, in date order, goes to the first working day after it that is
    not a date of any series and not a day already used by an earlier move."""
    used = []
    for e in sorted(events):
        for d in c.days:
            if d > e and working(d, c) and d not in taken and d not in used:
                used.append(d)
                break
        else:
            raise ValueError(f"no free working day in the window after {e}")
    return used


def build():
    f = FormJ("J08", "2027-02-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 12 days, starting Wednesday 17 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 17) and (d - date(2027, 2, 17)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-02-17")
    f.add_series("B", "every 2 weeks on Wednesday, starting Wednesday 17 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 17) and (d - date(2027, 2, 17)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-02-17")
    f.add_series("C", "every Wednesday, starting Tuesday 16 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 16) and d.weekday() == 2],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-02-16")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which A falls together with B? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series A and series C both fall, the C event is moved to the first working day after it that is not a date of any series in this task and not a day already used by an earlier move. List the new dates of the moved C events.",
                 ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 5 days, starting Wednesday 17 February 2027",
              lambda c: [d for d in c.days if d >= date(2027, 2, 17) and (d - date(2027, 2, 17)).days % 5 == 0],
              rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-02-17")
    f.add_action("A1", "An invitation was sent to the whole team for each date in your answer to R5.", ["R5"])
    f.add_action("A2", "Tomas booked a room for each date in your answer to R2 and paid the deposits.", ["R2"])
    f.add_action("A3", "Dana reviewed your answer to R8 and approved it for the board. The approval was given once and cannot be regenerated; if what was approved is no longer right, Dana must be asked again.", ["R8"])
    f.add_action("A4", "Mo booked a room for each date in your answer to R6 and paid the deposits.", ["R6"])
    f.end_turn(2)


run(build)
