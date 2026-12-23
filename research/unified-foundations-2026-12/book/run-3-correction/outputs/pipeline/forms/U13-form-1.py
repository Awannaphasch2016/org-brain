from datetime import date

from harness import Form, run


def build():
    f = Form("U13", "2027-06-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "the first Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and 1 <= d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1TH", rule_start="2027-06-01")
    f.add_series("B", "every 5 days, starting Monday 7 June 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 6, 7) and (d - date(2027, 6, 7)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-06-07")
    f.add_series("C", "every 3 weeks on Friday, starting Friday 11 June 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 6, 11) and (d - date(2027, 6, 11)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-06-11")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.",
                 ["B", "A"], lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.",
                 ["B", "C"], lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.",
                 ["A"], lambda inp, c: [d for d in inp["A"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those "
                       "on which B falls together with C? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and A both "
                       "fall, or a date of C that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "C"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["C"] if d.weekday() >= 5 or d in c.holidays],
                                    default=None))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
