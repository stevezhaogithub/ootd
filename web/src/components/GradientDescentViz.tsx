"use client";

import { useState } from "react";

/**
 * Interactive gradient-descent visualisation on the 1-D loss curve
 * L(w) = (w - 2)^2. Learners press "走一步" to watch the parameter descend the
 * parabola, building intuition for learning rate and convergence. Pure SVG, no
 * Python required — complements the runnable code in the lesson.
 */
export default function GradientDescentViz() {
  const target = 2;
  const loss = (w: number) => (w - target) ** 2;
  const grad = (w: number) => 2 * (w - target);

  const [w, setW] = useState(-4);
  const [lr, setLr] = useState(0.1);
  const [steps, setSteps] = useState(0);

  const step = () => {
    setW((cur) => cur - lr * grad(cur));
    setSteps((s) => s + 1);
  };
  const reset = () => {
    setW(-4);
    setSteps(0);
  };

  // SVG coordinate mapping: w in [-5,5] -> x in [0,400]; loss in [0,49] -> y.
  const W = 400;
  const H = 220;
  const toX = (wv: number) => ((wv + 5) / 10) * W;
  const toY = (l: number) => H - (l / 49) * (H - 20) - 10;

  const curve = Array.from({ length: 101 }, (_, i) => {
    const wv = -5 + (i / 100) * 10;
    return `${toX(wv)},${toY(loss(wv))}`;
  }).join(" ");

  return (
    <div className="my-6 rounded-lg border border-zinc-300 p-4 dark:border-zinc-700">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <polyline
          points={curve}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="text-zinc-400"
        />
        {/* current point on the curve */}
        <circle cx={toX(w)} cy={toY(loss(w))} r={7} className="fill-emerald-500" />
        {/* target / minimum */}
        <line
          x1={toX(target)}
          y1={10}
          x2={toX(target)}
          y2={H}
          strokeDasharray="4"
          className="stroke-zinc-300 dark:stroke-zinc-600"
        />
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <button
          onClick={step}
          className="rounded bg-emerald-600 px-4 py-1.5 font-medium text-white hover:bg-emerald-700"
        >
          走一步
        </button>
        <button
          onClick={reset}
          className="rounded border border-zinc-300 px-4 py-1.5 hover:border-zinc-400 dark:border-zinc-700"
        >
          重置
        </button>
        <label className="flex items-center gap-2">
          学习率 {lr.toFixed(2)}
          <input
            type="range"
            min={0.01}
            max={1}
            step={0.01}
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
        </label>
        <span className="text-zinc-500">
          步数 {steps} · w = {w.toFixed(3)} · 损失 = {loss(w).toFixed(3)}
        </span>
      </div>
    </div>
  );
}
