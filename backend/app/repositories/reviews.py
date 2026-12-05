from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.review_log import ReviewLog


def create(
    db: Session,
    *,
    user_id: int,
    card_id: int,
    grade: str,
    became_learned: bool,
    reviewed_at: datetime,
) -> ReviewLog:
    log = ReviewLog(
        user_id=user_id,
        card_id=card_id,
        grade=grade,
        became_learned=became_learned,
        reviewed_at=reviewed_at,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def count_user_reviews_since(db: Session, user_id: int, since: datetime) -> int:
    result = db.scalar(
        select(func.count(ReviewLog.id)).where(
            ReviewLog.user_id == user_id,
            ReviewLog.reviewed_at >= since,
        )
    )
    return result or 0


def count_user_learned_since(db: Session, user_id: int, since: datetime) -> int:
    result = db.scalar(
        select(func.count(ReviewLog.id)).where(
            ReviewLog.user_id == user_id,
            ReviewLog.reviewed_at >= since,
            ReviewLog.became_learned.is_(True),
        )
    )
    return result or 0
