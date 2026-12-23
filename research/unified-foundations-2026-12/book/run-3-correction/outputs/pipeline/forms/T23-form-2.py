from datetime import date, timedelta
from harness_j import FormJ, run

MON, TUE, WED, THU, FRI, SAT, SUN = range(7)

def working(d, c):
    return d.weekday() < SAT and d not in c.holidays

def build():
    f = FormJ("T23", "2027-07-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Tuesday, starting Wednesday 7 July 2027",
                 lambda c: [d for d in c.days if d.weekday() == TUE and d >= date(2027, 7, 7)],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-07-07")
    f.add_series("B", "every 3 weeks on Tuesday, starting Tuesday 13 July 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 13) and (d - date(2027, 7, 13)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-07-13")
    f.add_series("C", "the last Thursday of each month",
                 lambda c: [d for d in c.days if d.weekday() == THU and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1TH", rule_start="2027-07-01")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "How many dates of series C fall in August 2027?", ["C"],
                 lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 8)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which B falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and C both fall, or a date of A that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 3 weeks on Thursday, starting Thursday 15 July 2027",
              lambda c: [d for d in c.days if d >= date(2027, 7, 15) and (d - date(2027, 7, 15)).days % 21 == 0],
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-07-15")
    f.end_turn(2)

run(build)
