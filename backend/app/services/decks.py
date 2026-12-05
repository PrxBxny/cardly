from sqlalchemy.orm import Session

from app.models.card import Card
from app.models.deck import Deck
from app.repositories import cards as cards_repo
from app.repositories import decks as decks_repo
from app.repositories import reviews as reviews_repo
from app.services import srs


class DeckNotFound(Exception):
    pass


class CardNotFound(Exception):
    pass


def create_new_deck(
    db: Session, owner_id: int, title: str, language: str, description: str | None
) -> Deck:
    clean_description = description.strip() or None if description is not None else None
    return decks_repo.create(
        db, title.strip(), language.strip(), clean_description, owner_id
    )


def get_user_decks(db: Session, owner_id: int) -> list[Deck]:
    return decks_repo.get_all_by_owner(db, owner_id)


def get_deck_or_404(db: Session, deck_id: int, user_id: int) -> Deck:
    deck = decks_repo.get_by_id(db, deck_id)
    if deck is None or deck.owner_id != user_id:
        raise DeckNotFound()
    return deck


def update_deck(db: Session, deck_id: int, user_id: int, updates: dict) -> Deck:
    deck = get_deck_or_404(db, deck_id, user_id)
    if "description" in updates and updates["description"] is not None:
        updates["description"] = updates["description"].strip() or None
    if not updates:
        return deck
    return decks_repo.update(db, deck, updates)


def delete_deck(db: Session, deck_id: int, user_id: int) -> None:
    deck = get_deck_or_404(db, deck_id, user_id)
    decks_repo.delete(db, deck)


def add_card_to_deck(
    db: Session,
    deck_id: int,
    user_id: int,
    word: str,
    translation: str,
    example: str | None,
) -> Card:
    deck = get_deck_or_404(db, deck_id, user_id)
    clean_example = example.strip() or None if example is not None else None
    return cards_repo.create(
        db, word.strip(), translation.strip(), clean_example, deck.id
    )


def get_deck_cards(db: Session, deck_id: int, user_id: int) -> list[Card]:
    deck = get_deck_or_404(db, deck_id, user_id)
    return cards_repo.get_all_by_deck(db, deck.id)


def get_card_or_404(db: Session, card_id: int, user_id: int) -> Card:
    card = cards_repo.get_by_id(db, card_id)
    if not card:
        raise CardNotFound()
    try:
        get_deck_or_404(db, card.deck_id, user_id)
    except DeckNotFound:
        raise CardNotFound()
    return card


def update_card(db: Session, card_id: int, user_id: int, updates: dict) -> Card:
    card = get_card_or_404(db, card_id, user_id)
    if "example" in updates and updates["example"] is not None:
        updates["example"] = updates["example"].strip() or None
    if not updates:
        return card
    return cards_repo.update(db, card, updates)


def delete_card(db: Session, card_id: int, user_id: int) -> None:
    card = get_card_or_404(db, card_id, user_id)
    cards_repo.delete(db, card)


def review_card(db: Session, card_id: int, user_id: int, grade: str) -> Card:
    card = get_card_or_404(db, card_id, user_id)
    previous_status = card.status

    now = srs.utcnow()
    result = srs.calculate_next_review(
        interval_days=card.interval_days,
        ease_factor=card.ease_factor,
        repetitions=card.repetitions,
        grade=grade,
        now=now,
    )

    updated_card = cards_repo.update_review(
        db,
        card,
        status=result.status,
        interval_days=result.interval_days,
        ease_factor=result.ease_factor,
        repetitions=result.repetitions,
        next_review_at=result.next_review_at,
        last_reviewed_at=now,
    )

    reviews_repo.create(
        db,
        user_id=user_id,
        card_id=card.id,
        grade=grade,
        became_learned=(previous_status != "learned" and result.status == "learned"),
        reviewed_at=now,
    )

    return updated_card


def get_due_cards(db: Session, deck_id: int, user_id: int) -> list[Card]:
    deck = get_deck_or_404(db, deck_id, user_id)
    return cards_repo.get_due_by_deck(db, deck.id, srs.utcnow())
