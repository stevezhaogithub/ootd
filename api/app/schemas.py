from pydantic import BaseModel


class LessonMeta(BaseModel):
    slug: str
    title: str
    order: int = 0
    summary: str = ""


class CourseMeta(BaseModel):
    slug: str
    title: str
    order: int = 0
    summary: str = ""
    level: str = "beginner"  # beginner | intermediate | advanced
    lessons: list[LessonMeta] = []


class PathMeta(BaseModel):
    slug: str
    title: str
    order: int = 0
    summary: str = ""
    courses: list[CourseMeta] = []


class ProgressIn(BaseModel):
    user_id: str = "anon"
    lesson_key: str


class ProgressOut(BaseModel):
    id: int
    user_id: str
    lesson_key: str

    model_config = {"from_attributes": True}
