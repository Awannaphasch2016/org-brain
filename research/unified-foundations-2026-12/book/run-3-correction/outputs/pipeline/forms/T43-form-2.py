from datetime import date
from harness_j import FormJ, run

def build():
    f = FormJ("T43", "2027-02-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Tuesday, starting Tuesday 9 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 9) and (d - date(2027, 2, 9)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-02-09")
    f.add_series("B", "every 5 days, starting Wednesday 10 February 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 2, 10) and (d - date(2027, 2, 10)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-02-10")
    f.add_series("C", "day 22 of each month",
                 lambda c: [d for d in c.days if d.day == 22],
                 rule="FREQ=MONTHLY;BYMONTHDAY=22", rule_start="2027-02-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 15 days, starting Wednesday 10 February 2027",
              lambda c: [d for d in c.days if d >= date(2027, 2, 10) and (d - date(2027, 2, 10)).days % 15 == 0],
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-02-10")
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which B "
                 "falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and C both fall, or a "
                 "date of A that is not a working day? Answer \"none\" if there is none.", ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if d.weekday() >= 5 or d in c.holidays],
                                    default=None))
    f.end_turn(2)

run(build)
