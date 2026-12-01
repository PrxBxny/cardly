from pydantic import BaseModel, ConfigDict, Field


class CardCreate(BaseModel):
    word: str = Field(min_length=1, max_length=100)
    translation: str = Field(min_length=1, max_length=225)
    example: str | None = None

class CardRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    word: str
    translation: str
    example: str | None
    status: str
    deck_id: int

class CardReview(BaseModel):
    # Валидация на уровне Pydantic: принимаем только эти три значения
    grade: str = Field(pattern="^(again|hard|easy)$")