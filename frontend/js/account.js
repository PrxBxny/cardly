// js/account.js

if (!localStorage.getItem("token")) {
  window.location.href = "login.html";
} else {
  loadProfile();
  loadStats();
  loadDecksProgress();
}

async function loadProfile() {
  try {
    const user = await apiFetch("/api/me");
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("user-email").textContent = user.email;

    const date = new Date(user.created_at);
    const dateEl = document.getElementById("user-date");
    dateEl.dateTime = user.created_at;
    dateEl.textContent = date.toLocaleDateString("ru-RU");
  } catch (error) {
    console.error("Не удалось загрузить профиль", error);
  }
}

async function loadStats() {
  try {
    const stats = await apiFetch("/api/me/stats");
    document.getElementById("stat-decks").textContent = stats.decks;
    document.getElementById("stat-cards").textContent = stats.cards;
  } catch (error) {
    console.error("Не удалось загрузить статистику", error);
  }
}

async function loadDecksProgress() {
  const list = document.getElementById("progress-list");
  if (!list) return;

  try {
    const decks = await apiFetch("/api/decks/");
    list.innerHTML = "";

    if (decks.length === 0) {
      const li = document.createElement("li");
      li.textContent = "У вас пока нет колод.";
      list.appendChild(li);
      return;
    }

    for (const deck of decks) {
      const percent =
        deck.total_cards > 0 ? Math.round((deck.learned_cards / deck.total_cards) * 100) : 0;

      const li = document.createElement("li");

      const link = document.createElement("a");
      link.href = `deck.html?id=${deck.id}`;
      link.textContent = deck.title;

      const progress = document.createElement("progress");
      progress.value = percent;
      progress.max = 100;
      progress.setAttribute("aria-label", `Прогресс ${percent}%`);

      const info = document.createElement("p");
      info.className = "deck-progress";
      info.textContent = `Выучено ${deck.learned_cards} из ${deck.total_cards} (${percent}%) · К повторению: ${deck.due_cards}`;

      li.append(link, progress, info);
      list.appendChild(li);
    }
  } catch (error) {
    console.error("Не удалось загрузить колоды", error);
  }
}
