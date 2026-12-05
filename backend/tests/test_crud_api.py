from tests.test_decks_srs_api import create_deck_and_card, register_and_login


def test_update_deck_partial_and_clear_description(client):
    headers = register_and_login(client, "crud1@example.com")
    deck_id, _ = create_deck_and_card(client, headers)

    resp = client.patch(
        f"/api/decks/{deck_id}",
        json={"title": "Updated B1", "description": ""},
        headers=headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["title"] == "Updated B1"
    assert data["language"] == "en"
    assert data["description"] is None


def test_update_deck_rejects_blank_or_null_title(client):
    headers = register_and_login(client, "crud2@example.com")
    deck_id, _ = create_deck_and_card(client, headers)

    r_blank = client.patch(
        f"/api/decks/{deck_id}",
        json={"title": "   "},
        headers=headers,
    )
    assert r_blank.status_code == 422

    r_null = client.patch(
        f"/api/decks/{deck_id}",
        json={"title": None},
        headers=headers,
    )
    assert r_null.status_code == 422


def test_delete_deck_cascades_cards(client):
    headers = register_and_login(client, "crud3@example.com")
    deck_id, _ = create_deck_and_card(client, headers)

    del_resp = client.delete(f"/api/decks/{deck_id}", headers=headers)
    assert del_resp.status_code == 204

    get_resp = client.get(f"/api/decks/{deck_id}", headers=headers)
    assert get_resp.status_code == 404

    stats = client.get("/api/me/stats", headers=headers).json()
    assert stats == {"decks": 0, "cards": 0}


def test_update_card_preserves_srs_progress(client):
    headers = register_and_login(client, "crud4@example.com")
    deck_id, card_id = create_deck_and_card(client, headers)

    # Сначала оцениваем карточку, чтобы появился SRS-прогресс
    client.post(
        f"/api/decks/cards/{card_id}/review",
        json={"grade": "hard"},
        headers=headers,
    )

    # Редактируем текст карточки
    patch_resp = client.patch(
        f"/api/decks/cards/{card_id}",
        json={
            "word": "transient",
            "translation": "преходящий",
            "example": "A transient feeling.",
        },
        headers=headers,
    )
    assert patch_resp.status_code == 200
    card = patch_resp.json()
    assert card["word"] == "transient"
    assert card["translation"] == "преходящий"
    assert card["example"] == "A transient feeling."
    assert card["status"] == "learning"
    assert card["interval_days"] == 1
    assert card["repetitions"] == 1


def test_delete_card_updates_deck_count(client):
    headers = register_and_login(client, "crud5@example.com")
    deck_id, card_id = create_deck_and_card(client, headers)

    del_resp = client.delete(f"/api/decks/cards/{card_id}", headers=headers)
    assert del_resp.status_code == 204

    deck_info = client.get(f"/api/decks/{deck_id}", headers=headers).json()
    assert deck_info["total_cards"] == 0
    assert deck_info["due_cards"] == 0


def test_foreign_user_cannot_modify_or_delete_deck_and_card(client):
    owner_headers = register_and_login(client, "owner_crud@example.com")
    deck_id, card_id = create_deck_and_card(client, owner_headers)

    other_headers = register_and_login(client, "other_crud@example.com")

    assert (
        client.patch(
            f"/api/decks/{deck_id}", json={"title": "Hack"}, headers=other_headers
        ).status_code
        == 404
    )
    assert (
        client.delete(f"/api/decks/{deck_id}", headers=other_headers).status_code == 404
    )
    assert (
        client.patch(
            f"/api/decks/cards/{card_id}", json={"word": "hack"}, headers=other_headers
        ).status_code
        == 404
    )
    assert (
        client.delete(f"/api/decks/cards/{card_id}", headers=other_headers).status_code
        == 404
    )
