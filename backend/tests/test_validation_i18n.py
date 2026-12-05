from tests.test_decks_srs_api import register_and_login


def test_register_validation_errors_are_in_russian(client):
    resp = client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "name": "А", "password": "123"},
    )
    assert resp.status_code == 422
    messages = [err["msg"] for err in resp.json()["detail"]]

    assert "Введите корректный адрес электронной почты" in messages
    assert "Имя: минимум 2 симв." in messages
    assert "Пароль: минимум 8 симв." in messages


def test_create_deck_rejects_whitespace_only_title_in_russian(client):
    headers = register_and_login(client, "val1@example.com")

    resp = client.post(
        "/api/decks/",
        json={"title": "   ", "language": "en", "description": None},
        headers=headers,
    )
    assert resp.status_code == 422
    messages = [err["msg"] for err in resp.json()["detail"]]
    assert "Название: минимум 3 симв." in messages


def test_create_card_rejects_blank_word_in_russian(client):
    headers = register_and_login(client, "val2@example.com")
    deck_id = client.post(
        "/api/decks/",
        json={"title": "Deck One", "language": "en", "description": None},
        headers=headers,
    ).json()["id"]

    resp = client.post(
        f"/api/decks/{deck_id}/cards",
        json={"word": "   ", "translation": "тест", "example": None},
        headers=headers,
    )
    assert resp.status_code == 422
    messages = [err["msg"] for err in resp.json()["detail"]]
    assert "Слово: минимум 1 симв." in messages
