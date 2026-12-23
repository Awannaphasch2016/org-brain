from datetime import date
from harness import Form, run


def build():
    f = Form("U17", "2027-02-01", "2027-07-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "the fourth Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4MO", rule_start="2027-02-01")
    f.add_series("B", "every 3 weeks on Thursday, starting Thursday 11 February 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 2, 11) and (d - date(2027, 2, 11)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-02-11")
    f.add_series("C", "every 5 days, starting Sunday 14 February 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 2, 14) and (d - date(2027, 2, 14)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-02-14")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.",
                 ["C", "B"], lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.",
                 ["C", "A"], lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "How many dates of series B fall in July 2027?",
                 ["B"], lambda inp, c: len([d for d in inp["B"] if (d.year, d.month) == (2027, 7)]))
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on "
                       "which C falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which C and B both fall, "
                       "or a date of A that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if d.weekday() >= 5 or d in c.holidays],
                                    default=None))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
