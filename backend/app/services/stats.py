from sqlalchemy.orm import Session
from app.repositories import users as users_repo


def get_user_stats(db: Session, user_id: int) -> dict:
    """Возвращает словарь со статистикой для фронтенда"""
    return {
        "decks": users_repo.count_user_decks(db, user_id),
        "cards": users_repo.count_user_cards(db, user_id)
    }