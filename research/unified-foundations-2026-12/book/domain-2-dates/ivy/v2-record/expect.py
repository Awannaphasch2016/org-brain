# Ivy's expected dates, by hand-written rules over Python's datetime (no recurrence library).
import datetime as dt, calendar, sys
FULL='--full' in sys.argv
Y=2027; SAID=dt.date(2027,1,6)
D=lambda m,d: dt.date(Y,m,d)
days=[dt.date(Y,1,1)+dt.timedelta(n) for n in range(365)]
wd=lambda d: d.weekday()  # Mon=0
def nth(m,w,n):
    xs=[d for d in days if d.month==m and wd(d)==w]; return xs[n-1] if n>0 else xs[n]
def last_day(m): return D(m,calendar.monthrange(Y,m)[1])
E={}
E[1]=[d for d in days if wd(d)==0]
E[2]=[nth(m,0,1) for m in range(1,13)]
E[3]=[nth(m,4,-1) for m in range(1,13)]
E[4]=[D(m,15) for m in range(1,13)]
E[5]=[]
E[6]=[d for d in days if wd(d)<5]
E[7]=[d for d in days if d>=D(1,6) and wd(d)==2 and (d-D(1,6)).days%14==0]
E[8]=[D(m,31) for m in range(1,13) if calendar.monthrange(Y,m)[1]==31]          # reading: skip months without a 31st
E[9]=[last_day(m) for m in range(1,13)]
E[10]=[nth(m,1,2) for m in range(1,13)]
f0=SAID+dt.timedelta((4-wd(SAID))%7)                                              # reading: from the first Friday after the day said
E[11]=[d for d in days if d>=f0 and wd(d)==4 and (d-f0).days%14==0]
t0=SAID+dt.timedelta((3-wd(SAID))%7)                                              # reading: every two weeks, from the first Thursday after the day said
E[12]=[d for d in days if d>=t0 and wd(d)==3 and (d-t0).days%14==0]
E[13]=[D(m,1) for m in range(1,13,2)]                                             # reading: every two months, from January
E[14]=[d for d in days if d.day<=7]                                               # reading: days 1 to 7 of each month
E[15]=[nth(11,3,4)]
E[16]=[nth(11,3,-1)]
def first_weekday(m):
    d=D(m,1)
    while wd(d)>=5: d+=dt.timedelta(1)
    return d
E[17]=[first_weekday(m) for m in (1,4,7,10)]                                       # reading: weekdays only, no public holidays
E[18]=[last_day(m) for m in (3,6,9,12)]                                           # reading: calendar end of quarter
E[19]=[D(m,30) for m in range(1,13,2)]                                            # Jan,Mar,May,Jul,Sep,Nov: all have a 30th
def last_weekday(m):
    d=last_day(m)
    while wd(d)>=5: d-=dt.timedelta(1)
    return d
E[20]=[last_weekday(m) for m in range(1,13)]
E[21]=[D(1,1)+dt.timedelta(90*k) for k in range(5) if (D(1,1)+dt.timedelta(90*k)).year==Y]
E[22]=E[6]
E[23]=sorted([nth(m,0,1) for m in range(1,13)]+[nth(m,0,3) for m in range(1,13)])
E[24]=[d for d in days if wd(d) in (0,3)]
m0=SAID+dt.timedelta((0-wd(SAID))%7 or 7)                                         # reading: from the Monday after the day said
E[25]=[d for d in days if d>=m0 and wd(d)==0 and (d-m0).days%14==0]
E[26]=[SAID+dt.timedelta((4-wd(SAID))%7)]                                         # reading: the Friday of this week
E[27]=[SAID+dt.timedelta((5-wd(SAID))%7), SAID+dt.timedelta((6-wd(SAID))%7)]
E[28]=[SAID+dt.timedelta(14)]
nm=SAID.month%12+1
E[29]=[last_day(nm)]                                                              # reading: calendar end of next month
E[30]=[d for d in days if SAID<d<=last_day(4) and wd(d)==1]
print("said on:",SAID, calendar.day_name[SAID.weekday()])
for k in range(1,31):
    xs=E[k]; s=", ".join(d.isoformat() for d in xs) if (FULL or len(xs)<=14) else f"{len(xs)} dates: {xs[0]}, {xs[1]}, {xs[2]} ... {xs[-1]}"
    print(f"{k}: {s}")
