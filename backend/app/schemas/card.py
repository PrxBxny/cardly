from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, computed_field, field_validator

from app.services.srs import preview_intervals


class CardCreate(BaseModel):
    word: str = Field(min_length=1, max_length=100)
    translation: str = Field(min_length=1, max_length=225)
    example: str | None = Field(default=None, max_length=255)

    @field_validator("word", "translation", mode="before")
    @classmethod
    def strip_strings(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class CardUpdate(BaseModel):
    word: str | None = Field(default=None, min_length=1, max_length=100)
    translation: str | None = Field(default=None, min_length=1, max_length=225)
    example: str | None = Field(default=None, max_length=255)

    @field_validator("word", "translation", mode="before")
    @classmethod
    def strip_required_fields(cls, value):
        if value is None:
            raise ValueError("Поле не может быть пустым")
        if isinstance(value, str):
            return value.strip()
        return value


class CardRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    word: str
    translation: str
    example: str | None
    status: str
    deck_id: int
    interval_days: int
    ease_factor: float
    repetitions: int
    next_review_at: datetime
    last_reviewed_at: datetime | None

    @computed_field
    @property
    def interval_hints(self) -> dict[str, str]:
        return preview_intervals(self.interval_days, self.ease_factor, self.repetitions)


class CardReview(BaseModel):
    grade: str = Field(pattern="^(again|hard|easy)$")


class CardReviewResult(BaseModel):
    status: str = "ok"
    new_status: str
    interval_days: int
    ease_factor: float
    repetitions: int
    next_review_at: datetime
