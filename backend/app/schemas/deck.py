from pydantic import BaseModel, ConfigDict, Field


class DeckCreate(BaseModel):
    title: str = Field(min_length=3, max_length=100)
    language: str = Field(min_length=2, max_length=50)
    description: str | None = None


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
