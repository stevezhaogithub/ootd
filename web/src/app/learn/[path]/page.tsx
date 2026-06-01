import Link from "next/link";
import { notFound } from "next/navigation";

import { getPath, getPaths } from "@/lib/content";

export function generateStaticParams() {
  return getPaths().map((p) => ({ path: p.slug }));
}

export default async function PathPage({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  const { path } = await params;
  const data = getPath(path);
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/" className="text-sm text-emerald-600 hover:underline">
        ← 返回首页
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{data.title}</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">{data.summary}</p>

      <div className="mt-8 space-y-8">
        {data.courses.map((c) => (
          <section key={c.slug}>
            <h2 className="text-xl font-semibold">{c.title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{c.summary}</p>
            <ol className="mt-4 space-y-2">
              {c.lessons.map((l) => (
                <li key={l.slug}>
                  <Link
                    href={`/learn/${data.slug}/${c.slug}/${l.slug}`}
                    className="flex items-center justify-between rounded-lg border border-zinc-200 px-4 py-3 transition hover:border-emerald-500 dark:border-zinc-800"
                  >
                    <span>{l.title}</span>
                    <span className="text-sm text-zinc-400">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}
