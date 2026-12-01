from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.card import Card


def create(db: Session, word: str, translation: str, example: str | None, deck_id: int) -> Card:
    card = Card(word=word, translation=translation, example=example, deck_id=deck_id)
    db.add(card)
    db.commit()
    db.refresh(card)
    return card


def get_all_by_deck(db: Session, deck_id: int) -> list[Card]:
    return list(db.scalars(select(Card).where(Card.deck_id == deck_id)).all())


def get_by_id(db: Session, card_id: int) -> Card | None:
    return db.scalar(select(Card).where(Card.id == card_id))


def update_status(db: Session, card: Card, new_status: str) -> Card:
    card.status = new_status
    db.commit()
    db.refresh(card)
    return card


def get_due_by_deck(db: Session, deck_id: int) -> list[Card]:
    # Берем все карточки колоды, у которых статус НЕ "learned"
    return list(db.scalars(
        select(Card).where(Card.deck_id == deck_id, Card.status != "learned")
    ).all())
