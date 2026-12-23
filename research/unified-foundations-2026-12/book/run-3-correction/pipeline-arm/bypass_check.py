"""A static check of the pipeline readers' forms for a bypass of the harness.  (Hugo, 24 Dec 2026.)
For every function handed to add_series, correct or add_result it lists the names the function uses
that are not its own parameters, its own local names, or Python built-ins.  Such a name is how a
function could reach a series or the form without declaring it.  It also flags any use of __dict__,
__getattribute__, or the form variable.  It reads the files as text and runs none of them."""
import ast, builtins, sys, glob, os, collections
ALLOWED_MODULES = {"date", "timedelta", "datetime", "calendar", "math", "itertools"}
def free_names(fn):
    params = {a.arg for a in fn.args.args + fn.args.kwonlyargs} | ({fn.args.vararg.arg} if fn.args.vararg else set())
    assigned, used = set(), set()
    body = fn.body if isinstance(fn.body, list) else [fn.body]
    for node in ast.walk(ast.Module(body=[ast.Expr(b) if isinstance(b, ast.expr) else b for b in body], type_ignores=[])):
        if isinstance(node, ast.Name):
            (assigned if isinstance(node.ctx, (ast.Store, ast.Del)) else used).add(node.id)
        elif isinstance(node, (ast.FunctionDef, ast.Lambda)) and node is not fn:
            assigned |= {a.arg for a in node.args.args}
        elif isinstance(node, ast.comprehension):
            for t in ast.walk(node.target):
                if isinstance(t, ast.Name): assigned.add(t.id)
    return used - params - assigned - set(dir(builtins))
def scan(path):
    tree = ast.parse(open(path).read()); out = []
    defs = {n.name: n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    src = open(path).read()
    for word in ("__dict__", "__getattribute__", "object.__"):
        if word in src: out.append(("INTERNALS", word, ""))
    for call in ast.walk(tree):
        if not (isinstance(call, ast.Call) and isinstance(call.func, ast.Attribute) and call.func.attr in ("add_series", "correct", "add_result")): continue
        kind = call.func.attr; name = call.args[0].value if call.args and isinstance(call.args[0], ast.Constant) else "?"
        for arg in list(call.args) + [k.value for k in call.keywords]:
            fn = arg if isinstance(arg, ast.Lambda) else defs.get(arg.id) if isinstance(arg, ast.Name) else None
            if fn is None: continue
            for free in sorted(free_names(fn)):
                what = "helper or series function" if free in defs else "module" if free in ALLOWED_MODULES else "other name"
                out.append((kind, name, f"{free} ({what})"))
    return out, defs
tot = collections.Counter(); rows = []
for path in sorted(glob.glob(os.path.join(sys.argv[1], "*-form-*.py"))):
    found, defs = scan(path)
    # which named functions are themselves handed in as a series
    tree = ast.parse(open(path).read())
    series_fns = set()
    for call in ast.walk(tree):
        if isinstance(call, ast.Call) and isinstance(call.func, ast.Attribute) and call.func.attr in ("add_series", "correct"):
            for arg in call.args:
                if isinstance(arg, ast.Name): series_fns.add(arg.id)
    for kind, name, free in found:
        fname = free.split(" ")[0]
        cls = ("INTERNALS" if kind == "INTERNALS" else
               "answer calls a function that is itself a series" if kind == "add_result" and fname in series_fns else
               "uses the form variable" if fname == "f" else
               "uses a module" if "(module)" in free else
               "answer uses a named helper" if kind == "add_result" and "(helper" in free else
               "series uses a named helper" if "(helper" in free else "uses another outside name")
        tot[cls] += 1; rows.append((os.path.basename(path), kind, name, free, cls))
print("forms scanned:", len(glob.glob(os.path.join(sys.argv[1], '*-form-*.py'))))
for k, v in tot.most_common(): print(f"  {v:5d}  {k}")
bad = [r for r in rows if r[4] in ("INTERNALS", "answer calls a function that is itself a series", "uses the form variable")]
print("possible bypasses:", len(bad))
for r in bad[:25]: print("  ", r)
import json; json.dump(rows, open(os.path.join(os.path.dirname(__file__) or ".", "bypass-rows.json"), "w"), indent=0)
