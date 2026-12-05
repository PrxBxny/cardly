from pydantic import BaseModel, ConfigDict, Field, field_validator


class DeckCreate(BaseModel):
    title: str = Field(min_length=3, max_length=100)
    language: str = Field(min_length=2, max_length=50)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("title", "language", mode="before")
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class DeckUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=100)
    language: str | None = Field(default=None, min_length=2, max_length=50)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("title", "language", mode="before")
    @classmethod
    def strip_required_fields(cls, value):
        if value is None:
            raise ValueError("Поле не может быть пустым")
        if isinstance(value, str):
            return value.strip()
        return value


class DeckRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    language: str
    description: str | None
    owner_id: int
    total_cards: int
    learned_cards: int
    due_cards: int
