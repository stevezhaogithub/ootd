/// <reference lib="webworker" />
/**
 * Pyodide Web Worker.
 *
 * Runs Python entirely in the browser via WebAssembly so learners can execute
 * ML code (numpy / pandas / scikit-learn / matplotlib) with no backend sandbox.
 * The worker keeps the heavy interpreter off the UI thread.
 *
 * Message protocol — see src/types/pyodide.ts.
 */

const ctx = self as unknown as DedicatedWorkerGlobalScope;

const PYODIDE_VERSION = "0.28.0";
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

// Captures stdout/stderr and any matplotlib figures produced by user code,
// returning figures as base64 PNGs.
const RUNNER_PREAMBLE = `
import sys, io, base64, json

def __ootd_run(__user_code):
    import warnings
    warnings.filterwarnings("ignore")
    import matplotlib
    matplotlib.use("AGG")
    import matplotlib.pyplot as plt

    plt.close("all")
    __buf = io.StringIO()
    __old_out, __old_err = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = __buf
    __error = None
    try:
        exec(__user_code, {"__name__": "__main__"})
    except Exception:
        import traceback
        __error = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = __old_out, __old_err

    __images = []
    for __num in plt.get_fignums():
        __fig = plt.figure(__num)
        __img = io.BytesIO()
        __fig.savefig(__img, format="png", bbox_inches="tight")
        __img.seek(0)
        __images.append(base64.b64encode(__img.read()).decode("ascii"))
    plt.close("all")

    return json.dumps({"stdout": __buf.getvalue(), "images": __images, "error": __error})
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodide: any = null;
let loadingPromise: Promise<void> | null = null;

async function ensurePyodide(): Promise<void> {
  if (pyodide) return;
  if (!loadingPromise) {
    loadingPromise = (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (ctx as any).importScripts(`${INDEX_URL}pyodide.js`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pyodide = await (ctx as any).loadPyodide({ indexURL: INDEX_URL });
      await pyodide.loadPackage(["numpy", "matplotlib"]);
      pyodide.runPython(RUNNER_PREAMBLE);
    })();
  }
  await loadingPromise;
}

ctx.onmessage = async (event: MessageEvent) => {
  const { type, id, code } = event.data ?? {};

  if (type === "init") {
    try {
      await ensurePyodide();
      ctx.postMessage({ type: "ready" });
    } catch (err) {
      ctx.postMessage({ type: "ready", error: String(err) });
    }
    return;
  }

  if (type === "run") {
    try {
      await ensurePyodide();
      // Load any extra packages the snippet imports (e.g. pandas, scikit-learn).
      await pyodide.loadPackagesFromImports(code);
      pyodide.globals.set("__ootd_user_code", code);
      const raw = pyodide.runPython("__ootd_run(__ootd_user_code)");
      const parsed = JSON.parse(raw);
      ctx.postMessage({ type: "result", id, ...parsed });
    } catch (err) {
      ctx.postMessage({
        type: "result",
        id,
        stdout: "",
        images: [],
        error: String(err),
      });
    }
  }
};
