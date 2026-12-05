from datetime import datetime, timedelta

import pytest
from app.services.srs import (
    calculate_next_review,
    format_interval_hint,
    preview_intervals,
)

NOW = datetime(2026, 4, 1, 12, 0, 0)


def test_again_resets_progress_and_lowers_ease():
    res = calculate_next_review(
        interval_days=10,
        ease_factor=2.5,
        repetitions=3,
        grade="again",
        now=NOW,
    )

    assert res.repetitions == 0
    assert res.interval_days == 0
    assert res.ease_factor == 2.3
    assert res.next_review_at == NOW
    assert res.status == "new"


def test_ease_factor_never_drops_below_minimum():
    res_again = calculate_next_review(
        interval_days=2,
        ease_factor=1.35,
        repetitions=1,
        grade="again",
        now=NOW,
    )
    assert res_again.ease_factor == 1.3

    res_hard = calculate_next_review(
        interval_days=2,
        ease_factor=1.3,
        repetitions=1,
        grade="hard",
        now=NOW,
    )
    assert res_hard.ease_factor == 1.3


def test_hard_progression():
    first = calculate_next_review(0, 2.5, 0, "hard", now=NOW)
    assert first.interval_days == 1
    assert first.repetitions == 1
    assert first.ease_factor == 2.35
    assert first.next_review_at == NOW + timedelta(days=1)
    assert first.status == "learning"

    second = calculate_next_review(5, 2.35, 2, "hard", now=NOW)
    assert second.interval_days == 6
    assert second.repetitions == 3
    assert second.status == "learning"


def test_easy_progression_and_learned_threshold():
    first = calculate_next_review(0, 2.5, 0, "easy", now=NOW)
    assert first.interval_days == 4
    assert first.repetitions == 1
    assert first.ease_factor == 2.6
    assert first.status == "learning"

    second = calculate_next_review(
        first.interval_days, first.ease_factor, first.repetitions, "easy", now=NOW
    )
    assert second.interval_days == 7
    assert second.repetitions == 2
    assert second.ease_factor == 2.7
    assert second.status == "learned"

    third = calculate_next_review(
        second.interval_days, second.ease_factor, second.repetitions, "easy", now=NOW
    )
    assert third.interval_days == 19
    assert third.repetitions == 3
    assert third.status == "learned"


def test_invalid_grade_raises_value_error():
    with pytest.raises(ValueError):
        calculate_next_review(0, 2.5, 0, "perfect", now=NOW)


def test_format_interval_hint_pluralization():
    assert format_interval_hint(0) == "сегодня"
    assert format_interval_hint(1) == "через 1 день"
    assert format_interval_hint(2) == "через 2 дня"
    assert format_interval_hint(5) == "через 5 дней"
    assert format_interval_hint(11) == "через 11 дней"
    assert format_interval_hint(21) == "через 21 день"


def test_preview_intervals_for_new_card():
    hints = preview_intervals(0, 2.5, 0)
    assert hints == {
        "again": "сегодня",
        "hard": "через 1 день",
        "easy": "через 4 дня",
    }
