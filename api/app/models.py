from sqlalchemy import DateTime, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class Progress(Base):
    """Records that a user completed a specific lesson.

    `user_id` is a placeholder (defaults to "anon") until accounts land; the
    frontend MVP tracks progress in localStorage, but the schema is ready for
    server-side sync.
    """

    __tablename__ = "progress"
    __table_args__ = (
        UniqueConstraint("user_id", "lesson_key", name="uq_user_lesson"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[str] = mapped_column(default="anon", index=True)
    # Full lesson key: "<path>/<course>/<lesson>".
    lesson_key: Mapped[str] = mapped_column(index=True)
    completed_at: Mapped[object] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
