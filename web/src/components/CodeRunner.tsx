"use client";

import Editor from "@monaco-editor/react";
import { useState } from "react";

import { usePyodide } from "@/lib/usePyodide";
import type { RunResult } from "@/types/pyodide";

interface CodeRunnerProps {
  initialCode?: string;
  height?: number;
}

const DEFAULT_CODE = `import numpy as np

x = np.arange(5)
print("x =", x)
print("x squared =", x ** 2)
`;

/**
 * Interactive Python editor + runner used inside lessons. Executes code in the
 * browser via Pyodide and renders stdout and any matplotlib figures.
 */
export default function CodeRunner({
  initialCode = DEFAULT_CODE,
  height = 220,
}: CodeRunnerProps) {
  const { run, status } = usePyodide();
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<RunResult | null>(null);

  const busy = status === "loading" || status === "running";

  async function handleRun() {
    const r = await run(code);
    setResult(r);
  }

  return (
    <div className="my-6 overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700">
      <Editor
        height={height}
        defaultLanguage="python"
        value={code}
        onChange={(v) => setCode(v ?? "")}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          padding: { top: 10 },
        }}
      />
      <div className="flex items-center gap-3 border-t border-zinc-300 bg-zinc-100 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
        <button
          onClick={handleRun}
          disabled={busy}
          className="rounded bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {status === "loading"
            ? "加载 Python 运行时…"
            : status === "running"
              ? "运行中…"
              : "运行"}
        </button>
        <span className="text-xs text-zinc-500">在浏览器中运行（Pyodide）</span>
      </div>

      {result && (
        <div className="space-y-3 border-t border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-black">
          {result.stdout && (
            <pre className="overflow-x-auto whitespace-pre-wrap text-sm text-zinc-800 dark:text-zinc-200">
              {result.stdout}
            </pre>
          )}
          {result.error && (
            <pre className="overflow-x-auto whitespace-pre-wrap text-sm text-red-600 dark:text-red-400">
              {result.error}
            </pre>
          )}
          {result.images.map((img, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={`data:image/png;base64,${img}`}
              alt="matplotlib figure"
              className="max-w-full rounded border border-zinc-200 dark:border-zinc-800"
            />
          ))}
        </div>
      )}
    </div>
  );
}
