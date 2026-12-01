from datetime import datetime
from sqlalchemy import DateTime, String, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Deck(Base):
    __tablename__ = "decks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    language: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)

    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)


    # Связи (Relationships)
    # Позволяет обращаться к колоде как `deck.cards` (получить все карточки)
    cards: Mapped[list["Card"]] = relationship(back_populates="deck", cascade="all, delete-orphan") # type: ignore
    owner: Mapped["User"] = relationship(back_populates="decks") # type: ignore
    # ---cascade---
    # Если удаляется родитель (Пользователь), удали и всех его детей (Колоды).
    # А если колоду просто отвязали от пользователя (сделали owner_id = None), удали её как сироту (orphan)

    @property
    def total_cards(self) -> int:
        return len(self.cards)

    @property
    def learned_cards(self) -> int:
        return sum(1 for card in self.cards if card.status == "learned")
