from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.card import CardCreate, CardRead, CardReview, CardReviewResult
from app.schemas.deck import DeckCreate, DeckRead
from app.services import decks as decks_service

router = APIRouter(prefix="/api/decks", tags=["decks"])


@router.get("/", response_model=list[DeckRead])
def get_my_decks(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    """Вернуть список колод текущего пользователя"""
    return decks_service.get_user_decks(db, current_user.id)


@router.post("/", response_model=DeckRead, status_code=status.HTTP_201_CREATED)
def create_deck(
    data: DeckCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Создать новую колоду"""
    return decks_service.create_new_deck(
        db, current_user.id, data.title, data.language, data.description
    )


@router.get("/{deck_id}", response_model=DeckRead)
def get_deck(
    deck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Получить одну колоду по ID (только свою)"""
    try:
        return decks_service.get_deck_or_404(db, deck_id, current_user.id)
    except decks_service.DeckNotFound:
        raise HTTPException(status_code=404, detail="Колода не найдена")


@router.get("/{deck_id}/cards", response_model=list[CardRead])
def get_deck_cards(
    deck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Получить все карточки в колоде"""
    try:
        return decks_service.get_deck_cards(db, deck_id, current_user.id)
    except decks_service.DeckNotFound:
        raise HTTPException(status_code=404, detail="Колода не найдена")


@router.post(
    "/{deck_id}/cards", response_model=CardRead, status_code=status.HTTP_201_CREATED
)
def create_card(
    deck_id: int,
    data: CardCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Добавить карточку в колоду"""
    try:
        return decks_service.add_card_to_deck(
            db, deck_id, current_user.id, data.word, data.translation, data.example
        )
    except decks_service.DeckNotFound:
        raise HTTPException(status_code=404, detail="Колода не найдена")


@router.post("/cards/{card_id}/review", response_model=CardReviewResult)
def review_card(
    card_id: int,
    data: CardReview,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Оценить карточку и пересчитать интервал повторения"""
    try:
        updated_card = decks_service.review_card(
            db, card_id, current_user.id, data.grade
        )
        return CardReviewResult(
            status="ok",
            new_status=updated_card.status,
            interval_days=updated_card.interval_days,
            ease_factor=updated_card.ease_factor,
            repetitions=updated_card.repetitions,
            next_review_at=updated_card.next_review_at,
        )
    except decks_service.CardNotFound:
        raise HTTPException(status_code=404, detail="Карточка не найдена")


@router.get("/{deck_id}/due", response_model=list[CardRead])
def get_due_cards(
    deck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Получить карточки, у которых наступило время повторения"""
    try:
        return decks_service.get_due_cards(db, deck_id, current_user.id)
    except decks_service.DeckNotFound:
        raise HTTPException(status_code=404, detail="Колода не найдена")
