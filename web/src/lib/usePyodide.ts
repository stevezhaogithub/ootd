"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { RunResult, WorkerOutbound } from "@/types/pyodide";

type Status = "idle" | "loading" | "ready" | "running" | "error";

/**
 * Manages a single Pyodide Web Worker for a component and exposes a `run`
 * function. The worker is created lazily on first use to avoid downloading the
 * ~10MB runtime until the learner actually runs code.
 */
export function usePyodide() {
  const workerRef = useRef<Worker | null>(null);
  const idRef = useRef(0);
  const pendingRef = useRef<Map<number, (r: RunResult) => void>>(new Map());
  const [status, setStatus] = useState<Status>("idle");

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    setStatus("loading");
    const worker = new Worker(
      new URL("../lib/pyodide.worker.ts", import.meta.url),
    );
    worker.onmessage = (event: MessageEvent<WorkerOutbound>) => {
      const data = event.data;
      if (data.type === "ready") {
        setStatus(data.error ? "error" : "ready");
        return;
      }
      if (data.type === "result") {
        const resolve = pendingRef.current.get(data.id);
        pendingRef.current.delete(data.id);
        resolve?.({ stdout: data.stdout, images: data.images, error: data.error });
        setStatus("ready");
      }
    };
    worker.postMessage({ type: "init" });
    workerRef.current = worker;
    return worker;
  }, []);

  const run = useCallback(
    (code: string): Promise<RunResult> => {
      const worker = ensureWorker();
      const id = ++idRef.current;
      setStatus("running");
      return new Promise<RunResult>((resolve) => {
        pendingRef.current.set(id, resolve);
        worker.postMessage({ type: "run", id, code });
      });
    },
    [ensureWorker],
  );

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  return { run, status };
}
