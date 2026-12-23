from datetime import date, timedelta
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]
MON, THU = 0, 3

def working(d, c):
    return d.weekday() < 5 and d not in c.holidays

def build():
    f = FormJ("T40", "2027-01-01", "2027-06-30", holidays=HOLIDAYS)
    f.add_series("A", "the last Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == MON and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1MO", rule_start="2027-01-01")
    f.add_series("B", "the fourth Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == MON and 22 <= d.day <= 28],
                 rule="FREQ=MONTHLY;BYDAY=4MO", rule_start="2027-01-01")
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 21 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 21) and (d - date(2027, 1, 21)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-01-21")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series C fall in February 2027?", ["C"],
                 lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 2)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which A "
                 "falls together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and C both fall, or a "
                 "date of B that is not a working day? Answer \"none\" if there is none.", ["R4", "B"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "the first Monday of each month",
              lambda c: [d for d in c.days if d.weekday() == MON and 1 <= d.day <= 7],
              rule="FREQ=MONTHLY;BYDAY=1MO", rule_start="2027-01-01")
    f.end_turn(2)

run(build)
