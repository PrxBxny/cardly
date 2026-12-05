from dataclasses import dataclass
from datetime import UTC, datetime, timedelta


@dataclass(frozen=True)
class SRSResult:
    interval_days: int
    ease_factor: float
    repetitions: int
    next_review_at: datetime
    status: str


def utcnow() -> datetime:
    """Возвращает текущее время в UTC без tzinfo (совместимо с SQLite DateTime)."""
    return datetime.now(UTC).replace(tzinfo=None)


def calculate_next_review(
    interval_days: int,
    ease_factor: float,
    repetitions: int,
    grade: str,
    now: datetime | None = None,
) -> SRSResult:
    if now is None:
        current_time = utcnow()
    elif now.tzinfo is not None:
        current_time = now.astimezone(UTC).replace(tzinfo=None)
    else:
        current_time = now

    if grade == "again":
        new_repetitions = 0
        new_interval = 0
        new_ease = round(max(1.3, ease_factor - 0.2), 2)
        next_review_at = current_time
        status = "new"
    elif grade == "hard":
        if repetitions == 0:
            new_interval = 1
        else:
            new_interval = max(1, round(interval_days * 1.2))
        new_repetitions = repetitions + 1
        new_ease = round(max(1.3, ease_factor - 0.15), 2)
        next_review_at = current_time + timedelta(days=new_interval)
        status = "learning"
    elif grade == "easy":
        if repetitions == 0:
            new_interval = 4
        elif repetitions == 1:
            new_interval = 7
        else:
            new_interval = max(interval_days + 1, round(interval_days * ease_factor))
        new_repetitions = repetitions + 1
        new_ease = round(ease_factor + 0.1, 2)
        next_review_at = current_time + timedelta(days=new_interval)
        status = "learned" if new_interval >= 7 else "learning"
    else:
        raise ValueError(f"Неизвестная оценка: {grade}")

    return SRSResult(
        interval_days=new_interval,
        ease_factor=new_ease,
        repetitions=new_repetitions,
        next_review_at=next_review_at,
        status=status,
    )


def format_interval_hint(days: int) -> str:
    if days <= 0:
        return "сегодня"
    if days % 10 == 1 and days % 100 != 11:
        return f"через {days} день"
    if 2 <= days % 10 <= 4 and not (12 <= days % 100 <= 14):
        return f"через {days} дня"
    return f"через {days} дней"


def preview_intervals(
    interval_days: int, ease_factor: float, repetitions: int
) -> dict[str, str]:
    """Подсказки для кнопок оценки (каким будет интервал при каждом выборе)."""
    now = utcnow()
    return {
        grade: format_interval_hint(
            calculate_next_review(
                interval_days, ease_factor, repetitions, grade, now
            ).interval_days
        )
        for grade in ("again", "hard", "easy")
    }
