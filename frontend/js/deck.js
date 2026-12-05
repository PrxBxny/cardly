// js/deck.js

const urlParams = new URLSearchParams(window.location.search);
const deckId = urlParams.get("id");

if (!deckId) {
  window.location.href = "decks.html";
}

function parseUtcDate(isoString) {
  if (!isoString) return null;
  const hasTz = isoString.endsWith("Z") || isoString.includes("+");
  return new Date(hasTz ? isoString : `${isoString}Z`);
}

function formatNextReview(isoString) {
  const reviewDate = parseUtcDate(isoString);
  if (!reviewDate || Number.isNaN(reviewDate.getTime())) {
    return "—";
  }

  const now = new Date();
  if (reviewDate <= now) {
    return "Сейчас";
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfReviewDay = new Date(
    reviewDate.getFullYear(),
    reviewDate.getMonth(),
    reviewDate.getDate()
  );
  const diffDays = Math.round((startOfReviewDay - startOfToday) / 86400000);

  if (diffDays <= 0) return "Сегодня";
  if (diffDays === 1) return "Завтра";

  return reviewDate.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
  });
}

async function loadDeck() {
  try {
    const deck = await apiFetch(`/api/decks/${deckId}`);

    document.getElementById("deck-title").textContent = deck.title;
    document.getElementById("deck-description").textContent =
      deck.description || "Описание пока не добавлено.";
    document.getElementById("deck-language").textContent = deck.language;
    document.getElementById("deck-due").textContent = deck.due_cards;
    document.getElementById("deck-train-btn").href = `train.html?id=${deck.id}`;

    const cards = await apiFetch(`/api/decks/${deckId}/cards`);
    const tbody = document.getElementById("cards-tbody");

    document.getElementById("deck-count").textContent = cards.length;
    tbody.innerHTML = "";

    if (cards.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 4;
      td.textContent = "В этой колоде пока нет карточек. Самое время добавить!";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    for (const card of cards) {
      const tr = document.createElement("tr");

      let badgeClass = "badge-new";
      let statusText = "новая";
      if (card.status === "learning") {
        badgeClass = "badge-learning";
        statusText = "в процессе";
      } else if (card.status === "learned") {
        badgeClass = "badge-learned";
        statusText = "выучена";
      }

      const thWord = document.createElement("th");
      thWord.scope = "row";
      thWord.textContent = card.word;

      const tdTranslation = document.createElement("td");
      tdTranslation.textContent = card.translation;

      const tdStatus = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = `badge ${badgeClass}`;
      badge.textContent = statusText;
      tdStatus.appendChild(badge);

      const tdReview = document.createElement("td");
      tdReview.textContent = formatNextReview(card.next_review_at);

      tr.append(thWord, tdTranslation, tdStatus, tdReview);
      tbody.appendChild(tr);
    }
  } catch (error) {
    console.error("Ошибка загрузки колоды:", error);
    document.getElementById("deck-title").textContent = "Колода не найдена";
    document.getElementById("deck-description").textContent =
      "Возможно, она была удалена или у вас нет к ней доступа.";
  }
}

loadDeck();
