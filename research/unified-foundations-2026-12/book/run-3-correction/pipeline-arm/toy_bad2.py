from harness import Form, run
def build():
    f = Form("BAD", "2027-01-01", "2027-01-31")
    f.add_series("A", "every Monday", lambda c: [d for d in c.days if d.weekday() == 0])
    f.add_series("B", "every Tuesday", lambda c: [d for d in c.days if d.weekday() == 1])
    f.add_result("R1", "A, but it secretly reads B through the form", ["A"], lambda inp, c: f._series_dates("B"), unsure=None)
    f.end_turn(1)
run(build)
