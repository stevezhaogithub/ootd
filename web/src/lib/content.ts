import "server-only";

import fs from "fs";
import path from "path";

import matter from "gray-matter";

/**
 * Server-side reader for the shared `content/` directory at the repo root.
 *
 * Layout:
 *   content/<path>/path.json
 *   content/<path>/<course>/course.json
 *   content/<path>/<course>/<lesson>.mdx   (frontmatter: title, order, summary)
 *
 * Lesson bodies are MDX so they can embed interactive components such as
 * <CodeRunner/>. The FastAPI service exposes the same tree for non-Next clients.
 */

const CONTENT_DIR = path.join(process.cwd(), "..", "content");

export interface LessonMeta {
  slug: string;
  title: string;
  order: number;
  summary: string;
}

export interface CourseMeta {
  slug: string;
  title: string;
  order: number;
  summary: string;
  level: string;
  lessons: LessonMeta[];
}

export interface PathMeta {
  slug: string;
  title: string;
  order: number;
  summary: string;
  courses: CourseMeta[];
}

function readJson(file: string): Record<string, unknown> {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return {};
  }
}

function dirs(parent: string): string[] {
  if (!fs.existsSync(parent)) return [];
  return fs
    .readdirSync(parent, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}

function loadLessons(courseDir: string): LessonMeta[] {
  if (!fs.existsSync(courseDir)) return [];
  return fs
    .readdirSync(courseDir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(courseDir, f), "utf-8"));
      const slug = f.replace(/\.mdx$/, "");
      return {
        slug,
        title: (data.title as string) ?? slug,
        order: (data.order as number) ?? 0,
        summary: (data.summary as string) ?? "",
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

function loadCourses(pathDir: string): CourseMeta[] {
  return dirs(pathDir)
    .map((name) => {
      const courseDir = path.join(pathDir, name);
      const meta = readJson(path.join(courseDir, "course.json"));
      return {
        slug: name,
        title: (meta.title as string) ?? name,
        order: (meta.order as number) ?? 0,
        summary: (meta.summary as string) ?? "",
        level: (meta.level as string) ?? "beginner",
        lessons: loadLessons(courseDir),
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export function getPaths(): PathMeta[] {
  return dirs(CONTENT_DIR)
    .map((name) => {
      const pathDir = path.join(CONTENT_DIR, name);
      const meta = readJson(path.join(pathDir, "path.json"));
      return {
        slug: name,
        title: (meta.title as string) ?? name,
        order: (meta.order as number) ?? 0,
        summary: (meta.summary as string) ?? "",
        courses: loadCourses(pathDir),
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export function getPath(slug: string): PathMeta | undefined {
  return getPaths().find((p) => p.slug === slug);
}

export interface LessonContent {
  meta: LessonMeta;
  source: string;
  pathSlug: string;
  courseSlug: string;
}

export function getLesson(
  pathSlug: string,
  courseSlug: string,
  lessonSlug: string,
): LessonContent | null {
  const file = path.join(CONTENT_DIR, pathSlug, courseSlug, `${lessonSlug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf-8"));
  return {
    meta: {
      slug: lessonSlug,
      title: (data.title as string) ?? lessonSlug,
      order: (data.order as number) ?? 0,
      summary: (data.summary as string) ?? "",
    },
    source: content,
    pathSlug,
    courseSlug,
  };
}
