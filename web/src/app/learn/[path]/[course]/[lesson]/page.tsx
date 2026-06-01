import Link from "next/link";
import { notFound } from "next/navigation";

import CompleteButton from "@/components/CompleteButton";
import Lesson from "@/components/Lesson";
import { getLesson, getPath, getPaths } from "@/lib/content";

export function generateStaticParams() {
  const params: { path: string; course: string; lesson: string }[] = [];
  for (const p of getPaths()) {
    for (const c of p.courses) {
      for (const l of c.lessons) {
        params.push({ path: p.slug, course: c.slug, lesson: l.slug });
      }
    }
  }
  return params;
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ path: string; course: string; lesson: string }>;
}) {
  const { path, course, lesson } = await params;
  const data = getLesson(path, course, lesson);
  if (!data) notFound();

  // Compute prev/next within the course for sequential navigation.
  const courseMeta = getPath(path)?.courses.find((c) => c.slug === course);
  const lessons = courseMeta?.lessons ?? [];
  const idx = lessons.findIndex((l) => l.slug === lesson);
  const prev = idx > 0 ? lessons[idx - 1] : null;
  const next = idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null;
  const id = `${path}/${course}/${lesson}`;

  return (
    <main className="px-4 py-12">
      <div className="mx-auto mb-6 max-w-3xl">
        <Link
          href={`/learn/${path}`}
          className="text-sm text-emerald-600 hover:underline"
        >
          ← {courseMeta?.title ?? "课程"}
        </Link>
      </div>

      <Lesson source={data.source} />

      <div className="mx-auto mt-12 flex max-w-3xl items-center justify-between border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <div>
          {prev && (
            <Link
              href={`/learn/${path}/${course}/${prev.slug}`}
              className="text-sm text-emerald-600 hover:underline"
            >
              ← {prev.title}
            </Link>
          )}
        </div>
        <CompleteButton id={id} />
        <div>
          {next && (
            <Link
              href={`/learn/${path}/${course}/${next.slug}`}
              className="text-sm text-emerald-600 hover:underline"
            >
              {next.title} →
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
