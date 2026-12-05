from datetime import timedelta

from app.models.card import Card
from app.models.review_log import ReviewLog
from tests.conftest import utcnow_naive
from tests.test_decks_srs_api import register_and_login


def test_activity_initially_empty(client):
    headers = register_and_login(client, "act1@example.com")

    resp = client.get("/api/me/activity", headers=headers)
    assert resp.status_code == 200
    assert resp.json() == {
        "weekly": {"added": 0, "reviewed": 0, "learned": 0},
        "recent_cards": [],
    }


def test_activity_tracks_added_reviewed_learned_and_recent(client, db_session):
    headers = register_and_login(client, "act2@example.com")

    deck_id = client.post(
        "/api/decks/",
        json={"title": "Test Deck", "language": "en", "description": None},
        headers=headers,
    ).json()["id"]

    c1_id = client.post(
        f"/api/decks/{deck_id}/cards",
        json={"word": "first", "translation": "первый", "example": None},
        headers=headers,
    ).json()["id"]

    c2_id = client.post(
        f"/api/decks/{deck_id}/cards",
        json={"word": "second", "translation": "второй", "example": None},
        headers=headers,
    ).json()["id"]

    # Повторяем первую карточку (again -> hard)
    client.post(
        f"/api/decks/cards/{c1_id}/review", json={"grade": "again"}, headers=headers
    )
    client.post(
        f"/api/decks/cards/{c1_id}/review", json={"grade": "hard"}, headers=headers
    )

    # Вторую карточку доводим до выученной (easy дважды)
    client.post(
        f"/api/decks/cards/{c2_id}/review", json={"grade": "easy"}, headers=headers
    )
    card2 = db_session.get(Card, c2_id)
    card2.next_review_at = utcnow_naive() - timedelta(minutes=1)
    db_session.commit()
    client.post(
        f"/api/decks/cards/{c2_id}/review", json={"grade": "easy"}, headers=headers
    )

    # Повторное нажатие easy на уже выученной карточке не должно накручивать learned повторно
    card2 = db_session.get(Card, c2_id)
    card2.next_review_at = utcnow_naive() - timedelta(minutes=1)
    db_session.commit()
    client.post(
        f"/api/decks/cards/{c2_id}/review", json={"grade": "easy"}, headers=headers
    )

    resp = client.get("/api/me/activity", headers=headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["weekly"] == {"added": 2, "reviewed": 5, "learned": 1}
    assert [c["word"] for c in data["recent_cards"]] == ["second", "first"]


def test_activity_excludes_events_older_than_7_days(client, db_session):
    headers = register_and_login(client, "act3@example.com")

    deck_id = client.post(
        "/api/decks/",
        json={"title": "Old Deck", "language": "en", "description": None},
        headers=headers,
    ).json()["id"]

    card_id = client.post(
        f"/api/decks/{deck_id}/cards",
        json={"word": "ancient", "translation": "древний", "example": None},
        headers=headers,
    ).json()["id"]

    client.post(
        f"/api/decks/cards/{card_id}/review", json={"grade": "easy"}, headers=headers
    )

    # Сдвигаем даты создания и повторения на 10 дней назад
    old_date = utcnow_naive() - timedelta(days=10)
    card = db_session.get(Card, card_id)
    card.created_at = old_date
    log = db_session.query(ReviewLog).filter(ReviewLog.card_id == card_id).first()
    log.reviewed_at = old_date
    db_session.commit()

    data = client.get("/api/me/activity", headers=headers).json()
    assert data["weekly"] == {"added": 0, "reviewed": 0, "learned": 0}
    # Список последних добавленных всё равно показывает карточку
    assert len(data["recent_cards"]) == 1
    assert data["recent_cards"][0]["word"] == "ancient"


def test_deleting_card_preserves_weekly_review_count(client):
    headers = register_and_login(client, "act4@example.com")

    deck_id = client.post(
        "/api/decks/",
        json={"title": "Temp Deck", "language": "en", "description": None},
        headers=headers,
    ).json()["id"]

    card_id = client.post(
        f"/api/decks/{deck_id}/cards",
        json={"word": "temp", "translation": "временный", "example": None},
        headers=headers,
    ).json()["id"]

    client.post(
        f"/api/decks/cards/{card_id}/review", json={"grade": "hard"}, headers=headers
    )
    del_resp = client.delete(f"/api/decks/cards/{card_id}", headers=headers)
    assert del_resp.status_code == 204

    data = client.get("/api/me/activity", headers=headers).json()
    assert data["weekly"]["added"] == 0
    assert data["weekly"]["reviewed"] == 1
    assert data["recent_cards"] == []
