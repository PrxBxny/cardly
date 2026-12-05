from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.deck import Deck


def get_by_id(db: Session, deck_id: int) -> Deck | None:
    return db.scalar(select(Deck).where(Deck.id == deck_id))


def get_all_by_owner(db: Session, owner_id: int) -> list[Deck]:
    return list(db.scalars(select(Deck).where(Deck.owner_id == owner_id)).all())


def create(
    db: Session, title: str, language: str, description: str | None, owner_id: int
) -> Deck:
    deck = Deck(
        title=title, language=language, description=description, owner_id=owner_id
    )
    db.add(deck)
    db.commit()
    db.refresh(deck)
    return deck


def update(db: Session, deck: Deck, updates: dict) -> Deck:
    for key, value in updates.items():
        setattr(deck, key, value)
    db.commit()
    db.refresh(deck)
    return deck


def delete(db: Session, deck: Deck) -> None:
    db.delete(deck)
    db.commit()
