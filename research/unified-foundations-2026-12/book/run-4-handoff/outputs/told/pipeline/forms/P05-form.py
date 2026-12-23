from datetime import date, timedelta
from harness_h import FormH, run


def build():
    f = FormH("P05", "2027-07-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "every 3 weeks on Friday, starting Friday 9 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 9) and (d - date(2027, 7, 9)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-07-09")
    f.add_series("B", "every Wednesday, starting Tuesday 6 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 6) and d.weekday() == 2],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-07-06")
    f.add_series("C", "every 2 weeks on Wednesday, starting Wednesday 7 July 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 7) and (d - date(2027, 7, 7)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-07-07")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series A fall in November 2027?", ["R1"],
                 lambda inp, c: sum(1 for d in inp["R1"] if (d.year, d.month) == (2027, 11)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on which "
                 "B falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and A both fall, "
                 "or a date of C that is not a working day? Answer \"none\" if there is none.", ["R4", "R3"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["R3"] if d.weekday() >= 5 or d in c.holidays],
                                    default=None))

    f.add_action("A1", "Send the series C figures to finance.", ["R2", "R4"])
    f.add_action("A2", "Sign off the series B plan.", ["R2", "R5", "R6"])
    f.add_action("A3", "Enter the series C schedule into the planning system.", ["R2", "R7"])
    f.add_action("A4", "Approve the series C summary for the board.", ["R1", "R6"])
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
