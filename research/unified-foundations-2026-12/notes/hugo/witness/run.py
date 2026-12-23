import maude, sys
maude.init(advise=True)
ok = maude.load(sys.argv[1])
print("loaded:", ok)
