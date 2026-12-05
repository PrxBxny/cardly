from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.card import Card
from app.models.deck import Deck


def create(
    db: Session, word: str, translation: str, example: str | None, deck_id: int
) -> Card:
    card = Card(word=word, translation=translation, example=example, deck_id=deck_id)
    db.add(card)
    db.commit()
    db.refresh(card)
    return card


def get_all_by_deck(db: Session, deck_id: int) -> list[Card]:
    return list(db.scalars(select(Card).where(Card.deck_id == deck_id)).all())


def get_by_id(db: Session, card_id: int) -> Card | None:
    return db.scalar(select(Card).where(Card.id == card_id))


def update(db: Session, card: Card, updates: dict) -> Card:
    for key, value in updates.items():
        setattr(card, key, value)
    db.commit()
    db.refresh(card)
    return card


def delete(db: Session, card: Card) -> None:
    db.delete(card)
    db.commit()


def update_review(
    db: Session,
    card: Card,
    *,
    status: str,
    interval_days: int,
    ease_factor: float,
    repetitions: int,
    next_review_at: datetime,
    last_reviewed_at: datetime,
) -> Card:
    card.status = status
    card.interval_days = interval_days
    card.ease_factor = ease_factor
    card.repetitions = repetitions
    card.next_review_at = next_review_at
    card.last_reviewed_at = last_reviewed_at
    db.commit()
    db.refresh(card)
    return card


def get_due_by_deck(db: Session, deck_id: int, now: datetime) -> list[Card]:
    return list(
        db.scalars(
            select(Card)
            .where(Card.deck_id == deck_id, Card.next_review_at <= now)
            .order_by(Card.next_review_at.asc(), Card.id.asc())
        ).all()
    )


def count_created_by_user_since(db: Session, user_id: int, since: datetime) -> int:
    result = db.scalar(
        select(func.count(Card.id))
        .join(Deck)
        .where(Deck.owner_id == user_id, Card.created_at >= since)
    )
    return result or 0


def get_recent_by_user(db: Session, user_id: int, limit: int = 5) -> list[Card]:
    return list(
        db.scalars(
            select(Card)
            .join(Deck)
            .where(Deck.owner_id == user_id)
            .order_by(Card.created_at.desc(), Card.id.desc())
            .limit(limit)
        ).all()
    )
