from datetime import date
from harness_j import FormJ, run

def working(d, c):
    return d.weekday() < 5 and d not in c.holidays

def build():
    f = FormJ("J01", "2027-06-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Thursday, starting Saturday 12 June 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 12) and d.weekday() == 3],
                 rule="FREQ=WEEKLY;BYDAY=TH", rule_start="2027-06-12")
    f.add_series("B", "every 15 days, starting Friday 18 June 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 18) and (d - date(2027, 6, 18)).days % 15 == 0],
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-06-18")
    f.add_series("C", "every Tuesday, starting Tuesday 8 June 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 8) and d.weekday() == 1],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-06-08")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which A falls together with B? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and C both fall, or a date of B that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "B"], lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every Tuesday, starting Saturday 12 June 2027",
              lambda c: [d for d in c.days if d >= date(2027, 6, 12) and d.weekday() == 1],
              rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-06-12")
    f.add_action("A1", "Dana reviewed your answer to R8 and approved it for the board. The approval was given once and cannot be regenerated; if what was approved is no longer right, Dana must be asked again.", ["R8"])
    f.add_action("A2", "Tomas reviewed your answer to R3 and approved it for the board. The approval was given once and cannot be regenerated; if what was approved is no longer right, Tomas must be asked again.", ["R3"])
    f.add_action("A3", "Dana booked a room for each date in your answer to R7 and paid the deposits.", ["R7"])
    f.add_action("A4", "Your answer to R5 was reported to finance by Kofi, who set next quarter's room budget from it.", ["R5"])
    f.end_turn(2)

run(build)
