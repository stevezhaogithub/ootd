"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "ootd:progress";

function readProgress(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener("ootd:progress-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ootd:progress-change", callback);
  };
}

/**
 * Persists lesson completion in localStorage (MVP — no account required).
 * The storage key is the full lesson path "path/course/lesson". Reads use
 * useSyncExternalStore so the UI stays in sync without effect-driven setState.
 */
export function useProgress(id: string) {
  const done = useSyncExternalStore(
    subscribe,
    () => Boolean(readProgress()[id]),
    () => false,
  );

  const toggle = useCallback(() => {
    const next = { ...readProgress() };
    if (next[id]) delete next[id];
    else next[id] = true;
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("ootd:progress-change"));
  }, [id]);

  return { done, toggle };
}

export default function CompleteButton({ id }: { id: string }) {
  const { done, toggle } = useProgress(id);

  return (
    <button
      onClick={toggle}
      className={[
        "rounded-lg px-5 py-2 text-sm font-medium transition",
        done
          ? "bg-emerald-600 text-white hover:bg-emerald-700"
          : "border border-zinc-300 hover:border-emerald-500 dark:border-zinc-700",
      ].join(" ")}
    >
      {done ? "✓ 已完成" : "标记为已完成"}
    </button>
  );
}
