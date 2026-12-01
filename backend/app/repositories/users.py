from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.deck import Deck
from app.models.card import Card


# В этом слое только запросы к базе, никакой логики.
# Значения подставляются как параметры (WHERE email = ?), а не склеиваются со строкой SQL.
def create(db: Session, email: str, name: str, password_hash: str) -> User:
    user = User(email=email, name=name, password_hash=password_hash)
    db.add(user)
    db.commit()
    db.refresh(user)  # подтягиваем из базы id и created_at
    return user


def get_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email))


def get_by_id(db: Session, user_id: int) -> User | None:
    return db.scalar(select(User).where(User.id == user_id))


def count_user_decks(db: Session, user_id: int) -> int:
    """Считает количество колод пользователя"""
    result = db.scalar(select(func.count(Deck.id)).where(Deck.owner_id == user_id))
    return result or 0


def count_user_cards(db: Session, user_id: int) -> int:
    """Считает количество карточек во всех колодах пользователя"""
    result = db.scalar(
        select(func.count(Card.id))
        .join(Deck)
        .where(Deck.owner_id == user_id)
    )
    return result or 0
