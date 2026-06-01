import Link from "next/link";

import { getPaths } from "@/lib/content";

const levelLabel: Record<string, string> = {
  beginner: "入门",
  intermediate: "进阶",
  advanced: "精通",
};

export default function Home() {
  const paths = getPaths();

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold">ootd · 机器学习从入门到精通</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        边读原理，边写代码。所有示例都能直接在浏览器里运行。
      </p>

      <div className="mt-10 space-y-10">
        {paths.map((p) => (
          <section key={p.slug}>
            <h2 className="text-xl font-semibold">{p.title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{p.summary}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {p.courses.map((c) => (
                <Link
                  key={c.slug}
                  href={`/learn/${p.slug}`}
                  className="rounded-lg border border-zinc-200 p-4 transition hover:border-emerald-500 dark:border-zinc-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.title}</span>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {levelLabel[c.level] ?? c.level}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-500">{c.summary}</p>
                  <p className="mt-2 text-xs text-zinc-400">
                    {c.lessons.length} 节课
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {paths.length === 0 && <p className="text-zinc-500">暂无课程内容。</p>}
      </div>
    </main>
  );
}
