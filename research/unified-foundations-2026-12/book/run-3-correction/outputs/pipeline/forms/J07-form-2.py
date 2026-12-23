from datetime import date, timedelta
from harness_j import FormJ, run

def build():
    f = FormJ("J07", "2027-01-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "day 26 of each month.",
                 lambda c: [d for d in c.days if d.day == 26],
                 rule="FREQ=MONTHLY;BYMONTHDAY=26", rule_start="2027-01-01")
    f.add_series("B", "every Tuesday, starting Thursday 7 January 2027.",
                 lambda c: [d for d in c.days if d.weekday() == 1 and d >= date(2027, 1, 7)],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-01-07")
    f.add_series("C", "every 2 weeks on Wednesday, starting Wednesday 20 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 20) and (d - date(2027, 1, 20)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-01-20")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series C fall in April 2027?", ["C"],
                 lambda inp, c: len([d for d in inp["C"] if (d.year, d.month) == (2027, 4)]))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which A falls "
                 "together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and C both fall, or a date "
                 "of B that is not a working day? Answer \"none\" if there is none.", ["R4", "B"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if d.weekday() >= 5 or d in c.holidays], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 2 weeks on Friday, starting Friday 22 January 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 1, 22) and (d - date(2027, 1, 22)).days % 14 == 0],
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-01-22")
    f.add_action("A1", "Dana booked a room for each date in your answer to R7 and paid the deposits.", ["R7"])
    f.add_action("A2", "Your answer to R4 was reported to finance by Kofi, who set next quarter's room budget from it.", ["R4"])
    f.add_action("A3", "Kofi reviewed your answer to R1 and approved it for the board. The approval was given once and cannot be "
                 "regenerated; if what was approved is no longer right, Kofi must be asked again.", ["R1"])
    f.add_action("A4", "Your answer to R3 was reported to finance by Tomas, who set next quarter's room budget from it.", ["R3"])
    f.end_turn(2)

run(build)
