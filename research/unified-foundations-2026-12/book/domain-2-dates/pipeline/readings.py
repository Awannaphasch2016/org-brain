"""Domain 2: thirty phrases about time, each read into one or more READINGS.

A reading is a record: the phrase kept verbatim, a meaning (a predicate on dates, written from
the named parts below and nothing else), what it needs from outside, and a translation into
the second notation (an iCalendar recurrence rule) or the reason there is none.
The readings are MY judgment of what each phrase can mean (Hugo, 24 Dec 2026): a judged step.
Stated year 2027; day said Monday 15 March 2027; range checked 2027-01-01 .. 2036-12-31.
"""
from datetime import date, timedelta
import calendar

SAID = date(2027, 3, 15)
LO, HI = date(2027, 1, 1), date(2036, 12, 31)
MO, TU, WE, TH, FR, SA, SU = range(7)

# ---- the named parts a meaning may be written from -------------------------------------
def mdays(d): return calendar.monthrange(d.year, d.month)[1]
def nth(d): return (d.day - 1) // 7 + 1                      # 1 = first such weekday of the month
def is_last_of_kind(d): return d.day + 7 > mdays(d)          # last such weekday of the month
def business(d): return d.weekday() < 5                      # Monday to Friday; NO holidays known
def first_business_of_month(d): return business(d) and not any(business(date(d.year, d.month, k)) for k in range(1, d.day))
def last_business_of_month(d): return business(d) and not any(business(date(d.year, d.month, k)) for k in range(d.day + 1, mdays(d) + 1))
def every(n_days, anchor): return lambda d: d >= anchor and (d - anchor).days % n_days == 0
def first_on_or_after(start, wd): return start + timedelta((wd - start.weekday()) % 7)
def monday_of(d): return d - timedelta(d.weekday())
def first_full_week_start(y, m): return first_on_or_after(date(y, m, 1), MO)

R = []
def reading(no, rid, says, meaning, rule=None, start=None, lost=None, needs=(), lo=LO, hi=HI, note=""):
    R.append(dict(no=no, id=f"{no}{rid}", says=says, meaning=meaning, rule=rule, start=start or lo,
                  lost=lost, needs=list(needs), lo=lo, hi=hi, note=note))

wk = "FREQ=WEEKLY"; mth = "FREQ=MONTHLY"; yr = "FREQ=YEARLY"
reading(1, "a", "each Monday", lambda d: d.weekday() == MO, f"{wk};BYDAY=MO")
reading(2, "a", "the first Monday of each month", lambda d: d.weekday() == MO and nth(d) == 1, f"{mth};BYDAY=1MO")
reading(3, "a", "the last Friday of each month", lambda d: d.weekday() == FR and is_last_of_kind(d), f"{mth};BYDAY=-1FR")
reading(4, "a", "day 15 of each month", lambda d: d.day == 15, f"{mth};BYMONTHDAY=15")
reading(5, "a", "29 February, in the years that have one", lambda d: (d.month, d.day) == (2, 29), f"{yr};BYMONTH=2;BYMONTHDAY=29")
reading(5, "b", "every year: 29 February, or the last day of February when there is none", lambda d: d.month == 2 and d.day == mdays(d), f"{yr};BYMONTH=2;BYMONTHDAY=-1")
reading(6, "a", "Monday to Friday", business, f"{wk};BYDAY=MO,TU,WE,TH,FR", note="a reading that leaves out public holidays needs a list from outside")
a7 = date(2027, 1, 6)
reading(7, "a", "Wednesdays two weeks apart, the first on 6 January 2027", every(14, a7), f"{wk};INTERVAL=2;BYDAY=WE", start=a7)
reading(8, "a", "day 31, only in months that have one", lambda d: d.day == 31, f"{mth};BYMONTHDAY=31")
reading(8, "b", "day 31, or the last day of a shorter month", lambda d: d.day == mdays(d), f"{mth};BYMONTHDAY=-1")
reading(9, "a", "the last day of each month", lambda d: d.day == mdays(d), f"{mth};BYMONTHDAY=-1")
reading(10, "a", "the second Tuesday of each month", lambda d: d.weekday() == TU and nth(d) == 2, f"{mth};BYDAY=2TU")
for no, wd, code in ((11, FR, "FR"), (12, TH, "TH"), (25, MO, "MO")):
    a = first_on_or_after(SAID, wd)
    reading(no, "a", "two weeks apart, the first on or after the day said", every(14, a), f"{wk};INTERVAL=2;BYDAY={code}", start=a, needs=["the day said, or a stated first date"], lo=SAID)
    reading(no, "b", "two weeks apart, the first one week later than that", every(14, a + timedelta(7)), f"{wk};INTERVAL=2;BYDAY={code}", start=a + timedelta(7), needs=["the day said, or a stated first date"], lo=SAID)
reading(13, "a", "the 1st of every second month, counting from January", lambda d: d.day == 1 and d.month % 2 == 1, f"{mth};INTERVAL=2;BYMONTHDAY=1", start=date(2027, 1, 1))
reading(13, "b", "the 1st of every second month, the first after the day said (April)", lambda d: d.day == 1 and d.month % 2 == 0, f"{mth};INTERVAL=2;BYMONTHDAY=1", start=date(2027, 4, 1), needs=["the day said"], lo=SAID)
reading(14, "a", "days 1 to 7 of each month", lambda d: d.day <= 7, f"{mth};BYMONTHDAY=1,2,3,4,5,6,7")
reading(14, "b", "the first Monday-to-Sunday week that lies wholly in the month", lambda d: 0 <= (d - first_full_week_start(d.year, d.month)).days < 7, None, lost="one rule cannot say 'the seven days from the first Monday'; it needs seven rules or a span")
reading(14, "c", "the Monday-to-Sunday week that contains the 1st (it may begin in the month before)",
        lambda d: any(monday_of(date(y, m, 1)) <= d < monday_of(date(y, m, 1)) + timedelta(7) for (y, m) in {(d.year, d.month), ((d.year + (d.month == 12)), d.month % 12 + 1)}),
        None, lost="the days belong to two months; no single monthly rule lists them")
reading(15, "a", "the fourth Thursday of November", lambda d: d.month == 11 and d.weekday() == TH and nth(d) == 4, f"{yr};BYMONTH=11;BYDAY=4TH")
reading(16, "a", "the last Thursday of November", lambda d: d.month == 11 and d.weekday() == TH and is_last_of_kind(d), f"{yr};BYMONTH=11;BYDAY=-1TH")
Q1 = (1, 4, 7, 10); Q3 = (3, 6, 9, 12)
reading(17, "a", "the first Monday-to-Friday day of January, April, July and October", lambda d: d.month in Q1 and first_business_of_month(d), f"{mth};BYMONTH=1,4,7,10;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=1")
reading(17, "b", "the same, but a public holiday is not a business day", None, None, lost="needs a list of public holidays; none is given", needs=["public holidays of a named country"])
reading(18, "a", "the last day of March, June, September and December", lambda d: d.month in Q3 and d.day == mdays(d), f"{mth};BYMONTH=3,6,9,12;BYMONTHDAY=-1")
reading(18, "b", "the last Monday-to-Friday day of each of those months", lambda d: d.month in Q3 and last_business_of_month(d), f"{mth};BYMONTH=3,6,9,12;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1")
reading(19, "a", "day 30 of January, March, May, July, September and November", lambda d: d.day == 30 and d.month % 2 == 1, f"{mth};INTERVAL=2;BYMONTHDAY=30", start=date(2027, 1, 1))
reading(20, "a", "the last Monday-to-Friday day of each month", last_business_of_month, f"{mth};BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1")
a21 = date(2027, 1, 1)
reading(21, "a", "1 January 2027 and every 90th day after it", every(90, a21), "FREQ=DAILY;INTERVAL=90", start=a21)
reading(21, "b", "every 90th day after 1 January 2027, that day not counted", lambda d: d > a21 and (d - a21).days % 90 == 0, "FREQ=DAILY;INTERVAL=90", start=a21 + timedelta(90))
reading(22, "a", "every day that is not a Saturday or a Sunday", lambda d: d.weekday() not in (SA, SU), f"{wk};BYDAY=MO,TU,WE,TH,FR")
reading(23, "a", "the first and the third Monday of each month", lambda d: d.weekday() == MO and nth(d) in (1, 3), f"{mth};BYDAY=1MO,3MO")
reading(24, "a", "each Monday and each Thursday", lambda d: d.weekday() in (MO, TH), f"{wk};BYDAY=MO,TH")
fri = first_on_or_after(SAID + timedelta(1), FR)
one = lambda day: (lambda d: d == day)
reading(26, "a", "the first Friday after the day said", one(fri), "FREQ=DAILY;COUNT=1", start=fri, needs=["the day said"], lo=SAID, note="one date, not a recurrence")
reading(26, "b", "the Friday of the week after the week it is said in", one(fri + timedelta(7)), "FREQ=DAILY;COUNT=1", start=fri + timedelta(7), needs=["the day said"], lo=SAID, note="one date, not a recurrence")
sat = first_on_or_after(SAID, SA)
reading(27, "a", "the Saturday and Sunday that follow the day said", lambda d: d in (sat, sat + timedelta(1)), "FREQ=DAILY;COUNT=2", start=sat, needs=["the day said"], lo=SAID)
reading(28, "a", "the day fourteen days after the day said", one(SAID + timedelta(14)), "FREQ=DAILY;COUNT=1", start=SAID + timedelta(14), needs=["the day said"], lo=SAID)
reading(28, "b", "some day within the fourteen days after the day said (a span, not a day)", lambda d: SAID < d <= SAID + timedelta(14), "FREQ=DAILY;COUNT=14", start=SAID + timedelta(1), needs=["the day said"], lo=SAID, note="the rule lists the span's days; that the phrase means ONE of them is lost")
eonm = date(2027, 4, 30)
reading(29, "a", "the last day of the month after the one it is said in", one(eonm), "FREQ=DAILY;COUNT=1", start=eonm, needs=["the day said"], lo=SAID, note="'the last business day' gives the same date here: 30 April 2027 is a Friday")
end_apr = date(2027, 4, 30)
reading(30, "a", "each Tuesday from the day said to 30 April 2027", lambda d: d.weekday() == TU and SAID <= d <= end_apr, f"{wk};BYDAY=TU;UNTIL=20270430T000000", start=first_on_or_after(SAID, TU), needs=["the day said", "which April"], lo=SAID, hi=end_apr)
reading(30, "b", "each Tuesday of 2027 up to 30 April", lambda d: d.weekday() == TU and date(2027, 1, 1) <= d <= end_apr, f"{wk};BYDAY=TU;UNTIL=20270430T000000", start=first_on_or_after(date(2027, 1, 1), TU), needs=["which April"], hi=end_apr)
