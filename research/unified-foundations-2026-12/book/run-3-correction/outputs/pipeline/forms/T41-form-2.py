from datetime import date, timedelta
from harness_j import FormJ, run

FRI = 4


def build():
    f = FormJ("T41", "2027-01-01", "2027-05-31",
              holidays=["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
                        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Friday, starting Sunday 17 January 2027",
                 lambda c: [d for d in c.days if d.weekday() == FRI and d >= date(2027, 1, 17)],
                 rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-01-17")
    f.add_series("B", "the last Friday of each month",
                 lambda c: [d for d in c.days if d.weekday() == FRI and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-01-01")
    f.add_series("C", "day 21 of each month",
                 lambda c: [d for d in c.days if d.day == 21],
                 rule="FREQ=MONTHLY;BYMONTHDAY=21", rule_start="2027-01-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "day 28 of each month",
              lambda c: [d for d in c.days if d.day == 28],
              rule="FREQ=MONTHLY;BYMONTHDAY=28", rule_start="2027-01-01")
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if d.weekday() > 4 or d in c.holidays])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with A, plus those on which C "
                 "falls together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))

    def moved(inp, c):
        # The search may pass the window's end, where inp holds no series dates. The one date it
        # reaches there, Tuesday 1 June 2027, is neither a Friday nor a day 28, so it is in no series.
        taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
        out = []
        for d in inp["R4"]:
            n = d + timedelta(1)
            while n.weekday() > 4 or n in c.holidays or n in taken:
                n += timedelta(1)
            taken.add(n)
            out.append(n)
        return out

    f.add_result("R8", "On each date where series C and series A both fall, the A event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved A events.", ["R4", "A", "B", "C"], moved,
                 unsure="2027-06-01 is after the window ends (2027-05-31 is a holiday); if the window rule also "
                        "limits the new dates, the answer is none")
    f.end_turn(2)


run(build)
