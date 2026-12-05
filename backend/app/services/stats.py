from datetime import timedelta

from sqlalchemy.orm import Session

from app.repositories import cards as cards_repo
from app.repositories import reviews as reviews_repo
from app.repositories import users as users_repo
from app.services import srs


def get_user_stats(db: Session, user_id: int) -> dict:
    """Возвращает словарь со статистикой для фронтенда"""
    return {
        "decks": users_repo.count_user_decks(db, user_id),
        "cards": users_repo.count_user_cards(db, user_id),
    }


def get_user_activity(db: Session, user_id: int) -> dict:
    """Возвращает итоги за последние 7 дней и 5 последних добавленных карточек."""
    week_ago = srs.utcnow() - timedelta(days=7)

    return {
        "weekly": {
            "added": cards_repo.count_created_by_user_since(db, user_id, week_ago),
            "reviewed": reviews_repo.count_user_reviews_since(db, user_id, week_ago),
            "learned": reviews_repo.count_user_learned_since(db, user_id, week_ago),
        },
        "recent_cards": cards_repo.get_recent_by_user(db, user_id, limit=5),
    }
