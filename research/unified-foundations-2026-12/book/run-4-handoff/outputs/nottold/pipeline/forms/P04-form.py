from datetime import date, timedelta
from harness_h import FormH, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    out = []
    for y, m in sorted({(d.year, d.month) for d in c.days}):
        d = date(y + m // 12, m % 12 + 1, 1) - timedelta(1)
        while not working(d, c):
            d -= timedelta(1)
        out.append(d)
    return out


def every(c, start, step):
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def build():
    f = FormH("P04", "2027-02-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Thursday, starting Thursday 4 February 2027.",
                 lambda c: every(c, date(2027, 2, 4), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-02-04")
    f.add_series("B", "the last working day of each month.", last_working_days)
    f.add_series("C", "every 2 weeks on Friday, starting Friday 19 February 2027.",
                 lambda c: every(c, date(2027, 2, 19), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-02-19")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.",
                 ["R1", "R2"], lambda inp, c: [d for d in inp["R2"] if d in inp["R1"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.",
                 ["R2", "R3"], lambda inp, c: [d for d in inp["R2"] if d in inp["R3"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.",
                 ["R1"], lambda inp, c: [d for d in inp["R1"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on "
                 "which B falls together with C? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and A both fall, "
                 "or a date of C that is not a working day? Answer \"none\" if there is none.",
                 ["R3", "R4"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["R3"] if not working(d, c)], default=None))

    f.add_action("A1", "Enter the series C schedule into the planning system. Priya enters it.", ["R3", "R6", "R7"])
    f.add_action("A2", "Sign off the series C plan. Tomas signs it off.", ["R2", "R6"])
    f.add_action("A3", "Send the series C figures to finance. Finance accepts them.", ["R2", "R6"])
    f.add_action("A4", "Confirm the series B rota with the team. The team confirms it.", ["R1", "R2", "R3"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
