from datetime import datetime
from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)

    # Связь: у одного юзера много колод
    decks: Mapped[list["Deck"]] = relationship(back_populates="owner", cascade="all, delete-orphan") # type: ignore
    # ---cascade---
    # Если удаляется родитель (Пользователь), удали и всех его детей (Колоды).
    # А если колоду просто отвязали от пользователя (сделали owner_id = None), удали её как сироту (orphan)
