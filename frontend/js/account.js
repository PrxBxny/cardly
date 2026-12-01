// js/account.js

if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
} else {
    loadProfile();
    loadStats();
    loadDecksProgress();
}

async function loadProfile() {
    try {
        const user = await apiFetch('/api/me');
        document.getElementById('user-name').textContent = user.name;
        document.getElementById('user-email').textContent = user.email;

        const date = new Date(user.created_at);
        document.getElementById('user-date').textContent = date.toLocaleDateString('ru-RU');
    } catch (error) {
        console.error("Не удалось загрузить профиль", error);
    }
}

async function loadStats() {
    try {
        const stats = await apiFetch('/api/me/stats');
        document.getElementById('stat-decks').textContent = stats.decks;
        document.getElementById('stat-cards').textContent = stats.cards;
    } catch (error) {
        console.error("Не удалось загрузить статистику", error);
    }
}

async function loadDecksProgress() {
    try {
        const decks = await apiFetch('/api/decks/');
        const list = document.getElementById('progress-list');
        list.innerHTML = '';

        if (decks.length === 0) {
            list.innerHTML = '<li>У вас пока нет колод.</li>';
            return;
        }

        for (const deck of decks) {
            const li = document.createElement('li');
            // Прогресс пока ставим 0%, так как мы пока не сохраняем статусы карточек
            li.innerHTML = `
                <a href="deck.html?id=${deck.id}">${deck.title}</a>
                <progress value="0" max="100" aria-label="Прогресс 0%"></progress>
                <p class="deck-progress">Перейти к изучению</p>
            `;
            list.appendChild(li);
        }
    } catch (error) {
        console.error("Не удалось загрузить колоды", error);
    }
}