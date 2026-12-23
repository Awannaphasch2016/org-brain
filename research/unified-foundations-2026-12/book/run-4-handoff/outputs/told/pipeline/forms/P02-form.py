from datetime import date
from harness_h import FormH, run

def build():
    f = FormH("P02", "2027-01-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 5 days, starting Wednesday 20 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 20) and (d - date(2027, 1, 20)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-01-20")
    f.add_series("B", "the third Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3MO", rule_start="2027-01-01")
    f.add_series("C", "every 3 weeks on Monday, starting Monday 25 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 25) and (d - date(2027, 1, 25)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=MO", rule_start="2027-01-25")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series B fall in May 2027?", ["B"],
                 lambda inp, c: sum(1 for d in inp["B"] if (d.year, d.month) == (2027, 5)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on which A falls "
                 "together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and B both fall, or a date "
                 "of C that is not a working day? Answer \"none\" if there is none.", ["R4", "C"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["C"] if d.weekday() >= 5 or d in c.holidays], default=None))
    f.add_action("A1", "Approve the series A summary for the board.", ["R4", "R7"])
    f.add_action("A2", "Book the rooms for the series A events.", ["R3", "R4", "R5"])
    f.add_action("A3", "Send the series C figures to finance.", ["R1", "R4"])
    f.add_action("A4", "Enter the series A schedule into the planning system.", ["R4", "R6"])
    f.end_turn(1)
    # Turn 2 goes below this line

run(build)
