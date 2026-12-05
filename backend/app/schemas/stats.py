from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RecentCardRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    word: str
    translation: str
    deck_id: int
    created_at: datetime


class WeeklyStatsRead(BaseModel):
    added: int
    reviewed: int
    learned: int


class UserActivityRead(BaseModel):
    weekly: WeeklyStatsRead
    recent_cards: list[RecentCardRead]
