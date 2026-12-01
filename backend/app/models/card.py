from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Card(Base):
    __tablename__ = "cards"

    id: Mapped[int] = mapped_column(primary_key=True)
    word: Mapped[str] = mapped_column(String(100), nullable=False)
    translation: Mapped[str] = mapped_column(String(255), nullable=False)
    example: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="new", nullable=False)

    # Внешний ключ: в какой колоде лежит карточка
    deck_id: Mapped[int] = mapped_column(ForeignKey("decks.id"), nullable=False)
    deck: Mapped["Deck"] = relationship(back_populates="cards") # type: ignore
