from datetime import date

from harness_j import FormJ, run


def build():
    f = FormJ("T13", "2027-06-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the second Friday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and 8 <= d.day <= 14],
                 rule="FREQ=MONTHLY;BYDAY=2FR", rule_start="2027-06-01")
    f.add_series("B", "every 10 days, starting Friday 4 June 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 4) and (d - date(2027, 6, 4)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-06-04")
    f.add_series("C", "every 2 weeks on Friday, starting Friday 18 June 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 6, 18) and (d - date(2027, 6, 18)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-06-18")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 2 weeks on Monday, starting Monday 21 June 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 6, 21) and (d - date(2027, 6, 21)).days % 14 == 0],
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-06-21")
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if d.weekday() >= 5 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on which "
                 "A falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and B both fall, "
                 "or a date of C that is not a working day? Answer \"none\" if there is none.", ["R4", "C"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["C"] if d.weekday() >= 5 or d in c.holidays],
                                    default=None))
    f.end_turn(2)


run(build)
