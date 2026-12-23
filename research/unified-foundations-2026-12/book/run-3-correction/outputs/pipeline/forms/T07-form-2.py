from datetime import date, timedelta
from harness_j import FormJ, run

HOL = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
       "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]

def build():
    f = FormJ("T07", "2027-03-01", "2027-08-31", holidays=HOL)
    f.add_series("A", "day 19 of each month",
                 lambda c: [d for d in c.days if d.day == 19],
                 rule="FREQ=MONTHLY;BYMONTHDAY=19", rule_start="2027-03-01")
    f.add_series("B", "every Wednesday, starting Saturday 20 March 2027",
                 lambda c: [d for d in c.days if d.weekday() == 2 and d >= date(2027, 3, 20)],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-03-20")
    f.add_series("C", "every 12 days, starting Monday 15 March 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 3, 15) and (d - date(2027, 3, 15)).days % 12 == 0],
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-03-15")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 10 days, starting Monday 15 March 2027",
              lambda c: [d for d in c.days if d >= date(2027, 3, 15) and (d - date(2027, 3, 15)).days % 10 == 0],
              rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-03-15")
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with A, plus those on which C falls "
                 "together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which C and A both fall, or a date "
                 "of B that is not a working day? Answer \"none\" if there is none.", ["R4", "B"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if d.weekday() >= 5 or d in c.holidays], default=None))
    f.end_turn(2)

run(build)
