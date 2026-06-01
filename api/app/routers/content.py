from fastapi import APIRouter, HTTPException

from app import content_loader
from app.schemas import PathMeta

router = APIRouter(prefix="/api", tags=["content"])


@router.get("/paths", response_model=list[PathMeta])
def list_paths() -> list[PathMeta]:
    return content_loader.load_paths()


@router.get("/lessons/{path_slug}/{course_slug}/{lesson_slug}")
def get_lesson(path_slug: str, course_slug: str, lesson_slug: str) -> dict[str, str]:
    body = content_loader.load_lesson_body(path_slug, course_slug, lesson_slug)
    if body is None:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return {"body": body}
