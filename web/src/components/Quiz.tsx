"use client";

import { useState } from "react";

interface QuizProps {
  question: string;
  options: string[];
  answer: number; // index of correct option
  explanation?: string;
}

/**
 * Inline multiple-choice check used in lessons to reinforce a concept.
 */
export default function Quiz({ question, options, answer, explanation }: QuizProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;

  return (
    <div className="my-6 rounded-lg border border-zinc-300 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <p className="mb-3 font-medium">{question}</p>
      <div className="space-y-2">
        {options.map((opt, i) => {
          const isCorrect = i === answer;
          const showState = answered && (i === picked || isCorrect);
          return (
            <button
              key={i}
              onClick={() => !answered && setPicked(i)}
              disabled={answered}
              className={[
                "block w-full rounded border px-3 py-2 text-left text-sm transition",
                showState && isCorrect
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                  : showState && i === picked
                    ? "border-red-500 bg-red-50 dark:bg-red-950"
                    : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700",
              ].join(" ")}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {answered && explanation && (
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          {picked === answer ? "✅ 正确！" : "❌ 再想想。"} {explanation}
        </p>
      )}
    </div>
  );
}
