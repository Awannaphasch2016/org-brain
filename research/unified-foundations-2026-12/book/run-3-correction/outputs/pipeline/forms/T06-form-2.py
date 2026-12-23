from datetime import date
from harness_j import FormJ, run

TUE, WED = 1, 2


def build():
    f = FormJ("T06", "2027-07-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "every Tuesday, starting Monday 12 July 2027",
                 lambda c: [d for d in c.days if d.weekday() == TUE and d >= date(2027, 7, 12)],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-07-12")
    f.add_series("B", "the fourth Wednesday of each month",
                 lambda c: [d for d in c.days if d.weekday() == WED and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4WE", rule_start="2027-07-01")
    f.add_series("C", "every Tuesday, starting Wednesday 7 July 2027",
                 lambda c: [d for d in c.days if d.weekday() == TUE and d >= date(2027, 7, 7)],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-07-07")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.",
                 ["A", "C"], lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.",
                 ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series C fall in July 2027?",
                 ["C"], lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 7)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those "
                       "on which A falls together with B? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and C both "
                       "fall, or a date of B that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "B"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if d.weekday() >= 5 or d in c.holidays],
                                    default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every Friday, starting Wednesday 7 July 2027",
              lambda c: [d for d in c.days if d.weekday() == 4 and d >= date(2027, 7, 7)],
              rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-07-07")
    f.end_turn(2)


run(build)
