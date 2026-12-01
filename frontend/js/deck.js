// js/deck.js

// 1. Получаем ID колоды из адресной строки (например, deck.html?id=5)
const urlParams = new URLSearchParams(window.location.search);
const deckId = urlParams.get('id');

if (!deckId) {
    window.location.href = 'decks.html'; // Если ID нет, кидаем на список колод
}

// 2. Загружаем данные
async function loadDeck() {
    try {
        // Загружаем информацию о колоде
        const deck = await apiFetch(`/api/decks/${deckId}`);

        document.getElementById('deck-title').textContent = deck.title;
        document.getElementById('deck-description').textContent = deck.description || 'Описание пока не добавлено.';
        document.getElementById('deck-language').textContent = deck.language;
        document.getElementById('deck-train-btn').href = `train.html?id=${deck.id}`;

        // Загружаем карточки
        const cards = await apiFetch(`/api/decks/${deckId}/cards`);
        const tbody = document.getElementById('cards-tbody');

        document.getElementById('deck-count').textContent = cards.length;
        tbody.innerHTML = ''; // Очищаем таблицу

        if (cards.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3">В этой колоде пока нет карточек. Самое время добавить!</td></tr>';
            return;
        }

        // Рисуем каждую карточку
        for (const card of cards) {
            const tr = document.createElement('tr');

            // Определяем класс для бейджа статуса
            let badgeClass = 'badge-new';
            let statusText = 'новая';
            if (card.status === 'learning') {
                badgeClass = 'badge-learning'; statusText = 'в процессе';
            } else if (card.status === 'learned') {
                badgeClass = 'badge-learned'; statusText = 'выучена';
            }

            tr.innerHTML = `
        <th scope="row">${card.word}</th>
        <td>${card.translation}</td>
        <td><span class="badge ${badgeClass}">${statusText}</span></td>
      `;
            tbody.appendChild(tr);
        }

    } catch (error) {
        console.error("Ошибка загрузки колоды:", error);
        document.getElementById('deck-title').textContent = "Колода не найдена";
        document.getElementById('deck-description').textContent = "Возможно, она была удалена или у вас нет к ней доступа.";
    }
}

loadDeck();