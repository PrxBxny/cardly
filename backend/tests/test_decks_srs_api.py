from datetime import timedelta

from app.models.card import Card
from tests.conftest import utcnow_naive


def register_and_login(
    client, email: str, password: str = "password123"
) -> dict[str, str]:
    reg = client.post(
        "/api/auth/register",
        json={"email": email, "name": "Test User", "password": password},
    )
    assert reg.status_code == 201

    login = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def create_deck_and_card(client, headers: dict[str, str]):
    deck_resp = client.post(
        "/api/decks/",
        json={"title": "English B1", "language": "en", "description": "Test"},
        headers=headers,
    )
    assert deck_resp.status_code == 201
    deck_id = deck_resp.json()["id"]

    card_resp = client.post(
        f"/api/decks/{deck_id}/cards",
        json={"word": "ephemeral", "translation": "мимолётный", "example": None},
        headers=headers,
    )
    assert card_resp.status_code == 201
    return deck_id, card_resp.json()["id"]


def test_new_card_is_due_with_interval_hints(client):
    headers = register_and_login(client, "u1@example.com")
    deck_id, card_id = create_deck_and_card(client, headers)

    due_resp = client.get(f"/api/decks/{deck_id}/due", headers=headers)
    assert due_resp.status_code == 200
    cards = due_resp.json()
    assert len(cards) == 1
    assert cards[0]["id"] == card_id
    assert cards[0]["interval_hints"] == {
        "again": "сегодня",
        "hard": "через 1 день",
        "easy": "через 4 дня",
    }


def test_review_easy_removes_card_from_due_and_second_easy_marks_learned(
    client, db_session
):
    headers = register_and_login(client, "u2@example.com")
    deck_id, card_id = create_deck_and_card(client, headers)

    # Первое нажатие "Легко" -> интервал 4 дня, карточка уходит из due
    r1 = client.post(
        f"/api/decks/cards/{card_id}/review",
        json={"grade": "easy"},
        headers=headers,
    )
    assert r1.status_code == 200
    data1 = r1.json()
    assert data1["interval_days"] == 4
    assert data1["repetitions"] == 1
    assert data1["new_status"] == "learning"

    due_after = client.get(f"/api/decks/{deck_id}/due", headers=headers).json()
    assert due_after == []

    deck_info = client.get(f"/api/decks/{deck_id}", headers=headers).json()
    assert deck_info["total_cards"] == 1
    assert deck_info["due_cards"] == 0
    assert deck_info["learned_cards"] == 0

    # Имитируем наступление времени следующего повторения
    card = db_session.get(Card, card_id)
    card.next_review_at = utcnow_naive() - timedelta(minutes=1)
    db_session.commit()

    # Второе нажатие "Легко" -> интервал 7 дней, статус learned
    r2 = client.post(
        f"/api/decks/cards/{card_id}/review",
        json={"grade": "easy"},
        headers=headers,
    )
    assert r2.status_code == 200
    data2 = r2.json()
    assert data2["interval_days"] == 7
    assert data2["new_status"] == "learned"

    deck_info_after = client.get(f"/api/decks/{deck_id}", headers=headers).json()
    assert deck_info_after["learned_cards"] == 1


def test_review_again_keeps_card_due_immediately(client):
    headers = register_and_login(client, "u3@example.com")
    deck_id, card_id = create_deck_and_card(client, headers)

    resp = client.post(
        f"/api/decks/cards/{card_id}/review",
        json={"grade": "again"},
        headers=headers,
    )
    assert resp.status_code == 200
    assert resp.json()["interval_days"] == 0
    assert resp.json()["repetitions"] == 0

    due = client.get(f"/api/decks/{deck_id}/due", headers=headers).json()
    assert len(due) == 1
    assert due[0]["id"] == card_id


def test_review_invalid_grade_returns_422(client):
    headers = register_and_login(client, "u4@example.com")
    _, card_id = create_deck_and_card(client, headers)

    resp = client.post(
        f"/api/decks/cards/{card_id}/review",
        json={"grade": "super"},
        headers=headers,
    )
    assert resp.status_code == 422


def test_review_foreign_card_returns_404(client):
    headers_owner = register_and_login(client, "owner@example.com")
    _, card_id = create_deck_and_card(client, headers_owner)

    headers_other = register_and_login(client, "other@example.com")
    resp = client.post(
        f"/api/decks/cards/{card_id}/review",
        json={"grade": "easy"},
        headers=headers_other,
    )
    assert resp.status_code == 404
