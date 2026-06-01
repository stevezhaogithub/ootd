from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Progress
from app.schemas import ProgressIn, ProgressOut

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("", response_model=list[ProgressOut])
def list_progress(
    user_id: str = "anon", db: Session = Depends(get_db)
) -> list[Progress]:
    rows = db.scalars(
        select(Progress).where(Progress.user_id == user_id)
    ).all()
    return list(rows)


@router.post("", response_model=ProgressOut)
def mark_complete(
    payload: ProgressIn, db: Session = Depends(get_db)
) -> Progress:
    existing = db.scalar(
        select(Progress).where(
            Progress.user_id == payload.user_id,
            Progress.lesson_key == payload.lesson_key,
        )
    )
    if existing:
        return existing
    row = Progress(user_id=payload.user_id, lesson_key=payload.lesson_key)
    db.add(row)
    db.commit()
    db.refresh(row)
    return row
