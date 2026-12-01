from sqlalchemy.orm import Session
from app.models.deck import Deck
from app.models.card import Card
from app.repositories import decks as decks_repo
from app.repositories import cards as cards_repo


class DeckNotFound(Exception):
    pass

class CardNotFound(Exception):
    pass


def create_new_deck(db: Session, owner_id: int, title: str, language: str, description: str | None) -> Deck:
    return decks_repo.create(db, title, language, description, owner_id)


def get_user_decks(db: Session, owner_id: int) -> list[Deck]:
    return decks_repo.get_all_by_owner(db, owner_id)


def get_deck_or_404(db: Session, deck_id: int, user_id: int) -> Deck:
    deck = decks_repo.get_by_id(db, deck_id)
    # Если колоды нет ИЛИ она принадлежит другому пользователю — выдаем ошибку
    if deck is None or deck.owner_id != user_id:
        raise DeckNotFound()
    return deck


def add_card_to_deck(db: Session, deck_id: int, user_id: int, word: str, translation: str, example: str | None) -> Card:
    # Сначала проверяем, что колода существует и принадлежит этому юзеру
    deck = get_deck_or_404(db, deck_id, user_id)

    # Создаем карточку
    return cards_repo.create(db, word, translation, example, deck.id)


def get_deck_cards(db: Session, deck_id: int, user_id: int) -> list[Card]:
    deck = get_deck_or_404(db, deck_id, user_id)
    return cards_repo.get_all_by_deck(db, deck.id)


def review_card(db: Session, card_id: int, user_id: int, grade: str) -> Card:
    # Находим карточку
    card = cards_repo.get_by_id(db, card_id)
    if not card:
        raise CardNotFound()

    # Проверяем права (карточка должна лежать в колоде пользователя)
    # Используем функцию, которую мы уже писали ранее, она выбросит ошибку, если колода чужая
    try:
        get_deck_or_404(db, card.deck_id, user_id)
    except DeckNotFound:
        raise CardNotFound() # Скрываем, что карточка существует, если она не наша

    # Определяем новый статус на основе оценки
    status_mapping = {
        "easy": "learned",
        "hard": "learning",
        "again": "new"
    }
    new_status = status_mapping[grade]

    # Сохраняем
    return cards_repo.update_status(db, card, new_status)


def get_due_cards(db: Session, deck_id: int, user_id: int) -> list[Card]:
    # Проверяем права на колоду
    deck = get_deck_or_404(db, deck_id, user_id)
    # Возвращаем только невыученные
    return cards_repo.get_due_by_deck(db, deck.id)
