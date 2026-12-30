const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
importScripts(BASE + 'pyodide.js');
const CHECK = `
import json, math, traceback
def _same(a, b):
    if isinstance(a, bool) or isinstance(b, bool): return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return math.isclose(a, b, abs_tol=1e-9)
    return a == b
def _run(code, tests):
    space, out = {}, []
    try:
        exec(compile(code, "your code", "exec"), space)
    except Exception:
        return json.dumps({"error": traceback.format_exc(limit=0).strip()})
    for call, want in json.loads(tests):
        try:
            got = eval(call, space)
            out.append([call, want, repr(got), _same(got, eval(want))])
        except Exception as e:
            out.append([call, want, type(e).__name__ + ": " + str(e), False])
    return json.dumps({"results": out})
_run`;
const ready = loadPyodide({ indexURL: BASE }).then(py => { const run = py.runPython(CHECK); postMessage({ ready: true }); return run; })
  .catch(e => postMessage({ broken: String(e) }));
onmessage = async ({ data }) => { const run = await ready; if (run) postMessage(JSON.parse(run(data.code, JSON.stringify(data.tests)))); };
