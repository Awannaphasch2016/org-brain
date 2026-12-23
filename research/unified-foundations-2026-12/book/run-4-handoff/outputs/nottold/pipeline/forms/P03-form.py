from datetime import date, timedelta
from harness_h import FormH, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def build():
    f = FormH("P03", "2027-03-01", "2027-07-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Monday, starting Tuesday 2 March 2027",
                 lambda c: [d for d in c.days if d.weekday() == 0 and d >= date(2027, 3, 2)],
                 rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-03-02")
    f.add_series("B", "day 11 of each month",
                 lambda c: [d for d in c.days if d.day == 11],
                 rule="FREQ=MONTHLY;BYMONTHDAY=11", rule_start="2027-03-01")
    f.add_series("C", "every 12 days, starting Thursday 11 March 2027",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 3, 11) and (d - date(2027, 3, 11)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-03-11")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.",
                 ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.",
                 ["A", "C"], lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.",
                 ["B"], lambda inp, c: [d for d in inp["B"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on "
                 "which A falls together with C? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and B both fall, "
                 "or a date of C that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "C"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["C"] if not working(d, c)], default=None))

    f.add_action("A1", "Send the series C figures to finance.", ["R1", "R4", "R6"])
    f.add_action("A2", "Enter the series A schedule into the planning system.", ["R3", "R6"])
    f.add_action("A3", "Approve the series A summary for the board.", ["R2", "R3", "R6"])
    f.add_action("A4", "Book the rooms for the series C events.", ["R4", "R5", "R8"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
