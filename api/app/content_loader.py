"""Loads course content from the filesystem.

Content layout (under settings.content_dir):

    <path-slug>/
        path.json                # {"title","order","summary"}
        <course-slug>/
            course.json          # {"title","order","summary","level"}
            <lesson>.mdx         # frontmatter: title, order, summary

Lessons are MDX files whose frontmatter holds metadata and whose body is the
rendered lesson (markdown + embedded React components like <CodeRunner/>).
"""

import json
from pathlib import Path

import frontmatter

from app.config import settings
from app.schemas import CourseMeta, LessonMeta, PathMeta


def _read_json(path: Path) -> dict:
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return {}


def _load_lessons(course_dir: Path) -> list[LessonMeta]:
    lessons: list[LessonMeta] = []
    for mdx in sorted(course_dir.glob("*.mdx")):
        post = frontmatter.load(mdx)
        lessons.append(
            LessonMeta(
                slug=mdx.stem,
                title=post.get("title", mdx.stem),
                order=post.get("order", 0),
                summary=post.get("summary", ""),
            )
        )
    return sorted(lessons, key=lambda x: (x.order, x.slug))


def _load_courses(path_dir: Path) -> list[CourseMeta]:
    courses: list[CourseMeta] = []
    for course_dir in sorted(p for p in path_dir.iterdir() if p.is_dir()):
        meta = _read_json(course_dir / "course.json")
        courses.append(
            CourseMeta(
                slug=course_dir.name,
                title=meta.get("title", course_dir.name),
                order=meta.get("order", 0),
                summary=meta.get("summary", ""),
                level=meta.get("level", "beginner"),
                lessons=_load_lessons(course_dir),
            )
        )
    return sorted(courses, key=lambda x: (x.order, x.slug))


def load_paths() -> list[PathMeta]:
    root = settings.content_dir
    if not root.exists():
        return []
    paths: list[PathMeta] = []
    for path_dir in sorted(p for p in root.iterdir() if p.is_dir()):
        meta = _read_json(path_dir / "path.json")
        paths.append(
            PathMeta(
                slug=path_dir.name,
                title=meta.get("title", path_dir.name),
                order=meta.get("order", 0),
                summary=meta.get("summary", ""),
                courses=_load_courses(path_dir),
            )
        )
    return sorted(paths, key=lambda x: (x.order, x.slug))


def load_lesson_body(path_slug: str, course_slug: str, lesson_slug: str) -> str | None:
    mdx = settings.content_dir / path_slug / course_slug / f"{lesson_slug}.mdx"
    if not mdx.exists():
        return None
    return frontmatter.load(mdx).content
