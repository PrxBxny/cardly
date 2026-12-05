const urlParams = new URLSearchParams(window.location.search);
const deckId = urlParams.get("id");

if (!deckId) {
  window.location.href = "decks.html";
}

const LANGUAGE_NAMES = {
  en: "Английский",
  de: "Немецкий",
  es: "Испанский",
  fr: "Французский",
  it: "Итальянский",
  ja: "Японский",
  zh: "Китайский",
  ko: "Корейский",
};

let currentDeck = null;

const editDeckToggle = document.getElementById("edit-deck-toggle");
const deleteDeckBtn = document.getElementById("delete-deck-btn");
const deckActionError = document.getElementById("deck-action-error");
const deckAddCardBtn = document.getElementById("deck-add-card-btn");

const editDeckForm = document.getElementById("edit-deck-form");
const editDeckTitle = document.getElementById("edit-deck-title");
const editDeckLanguage = document.getElementById("edit-deck-language");
const editDeckDescription = document.getElementById("edit-deck-description");
const editDeckError = document.getElementById("edit-deck-error");
const cancelEditDeck = document.getElementById("cancel-edit-deck");

const editCardForm = document.getElementById("edit-card-form");
const editCardId = document.getElementById("edit-card-id");
const editCardWord = document.getElementById("edit-card-word");
const editCardTranslation = document.getElementById("edit-card-translation");
const editCardExample = document.getElementById("edit-card-example");
const editCardError = document.getElementById("edit-card-error");
const cancelEditCard = document.getElementById("cancel-edit-card");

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

function openDeckEditor() {
  if (!currentDeck) return;
  editDeckError.hidden = true;
  editDeckTitle.value = currentDeck.title;
  editDeckLanguage.value = currentDeck.language;
  editDeckDescription.value = currentDeck.description || "";
  editDeckForm.hidden = false;
  editDeckTitle.focus();
}

function openCardEditor(card) {
  editCardError.hidden = true;
  editCardId.value = card.id;
  editCardWord.value = card.word;
  editCardTranslation.value = card.translation;
  editCardExample.value = card.example || "";
  editCardForm.hidden = false;
  editCardForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  editCardWord.focus();
}

async function handleDeleteCard(card) {
  if (!confirm(`Удалить карточку «${card.word}»?`)) {
    return;
  }

  deckActionError.hidden = true;

  try {
    await apiFetch(`/api/decks/cards/${card.id}`, { method: "DELETE" });
    if (String(editCardId.value) === String(card.id)) {
      editCardForm.hidden = true;
    }
    await loadDeck();
  } catch (error) {
    deckActionError.textContent = error.message || "Не удалось удалить карточку.";
    deckActionError.hidden = false;
  }
}

async function loadDeck() {
  deckActionError.hidden = true;

  try {
    const deck = await apiFetch(`/api/decks/${deckId}`);
    currentDeck = deck;

    document.getElementById("deck-title").textContent = deck.title;
    document.getElementById("deck-description").textContent =
      deck.description || "Описание пока не добавлено.";
    document.getElementById("deck-language").textContent =
      LANGUAGE_NAMES[deck.language] || deck.language;
    document.getElementById("deck-due").textContent = deck.due_cards;
    document.getElementById("deck-train-btn").href = `train.html?id=${deck.id}`;

    if (deckAddCardBtn) {
      deckAddCardBtn.href = `add.html?deck_id=${deck.id}`;
    }

    editDeckToggle.hidden = false;
    deleteDeckBtn.hidden = false;

    const cards = await apiFetch(`/api/decks/${deckId}/cards`);
    const tbody = document.getElementById("cards-tbody");

    document.getElementById("deck-count").textContent = cards.length;
    tbody.innerHTML = "";

    if (cards.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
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

      const tdActions = document.createElement("td");
      const actionsWrap = document.createElement("div");
      actionsWrap.className = "table-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-secondary btn-table";
      editBtn.textContent = "Изменить";
      editBtn.addEventListener("click", () => openCardEditor(card));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger btn-table";
      deleteBtn.textContent = "Удалить";
      deleteBtn.addEventListener("click", () => handleDeleteCard(card));

      actionsWrap.append(editBtn, deleteBtn);
      tdActions.appendChild(actionsWrap);

      tr.append(thWord, tdTranslation, tdStatus, tdReview, tdActions);
      tbody.appendChild(tr);
    }
  } catch (error) {
    console.error("Ошибка загрузки колоды:", error);
    document.getElementById("deck-title").textContent = "Колода не найдена";
    document.getElementById("deck-description").textContent =
      "Возможно, она была удалена или у вас нет к ней доступа.";
    editDeckToggle.hidden = true;
    deleteDeckBtn.hidden = true;
  }
}

editDeckToggle.addEventListener("click", () => {
  if (editDeckForm.hidden) {
    openDeckEditor();
  } else {
    editDeckForm.hidden = true;
  }
});

cancelEditDeck.addEventListener("click", () => {
  editDeckForm.hidden = true;
  editDeckError.hidden = true;
});

editDeckForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  editDeckError.hidden = true;

  const title = editDeckTitle.value.trim();
  const language = editDeckLanguage.value;
  const description = editDeckDescription.value.trim();

  if (title.length < 3) {
    editDeckError.textContent = "Название колоды должно быть не короче 3 символов.";
    editDeckError.hidden = false;
    return;
  }

  const submitBtn = editDeckForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    await apiFetch(`/api/decks/${deckId}`, {
      method: "PATCH",
      body: JSON.stringify({
        title,
        language,
        description: description || null,
      }),
    });
    editDeckForm.hidden = true;
    await loadDeck();
  } catch (error) {
    editDeckError.textContent = error.message;
    editDeckError.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

deleteDeckBtn.addEventListener("click", async () => {
  if (!currentDeck) return;
  if (!confirm(`Удалить колоду «${currentDeck.title}» и все её карточки?`)) {
    return;
  }

  deckActionError.hidden = true;
  deleteDeckBtn.disabled = true;

  try {
    await apiFetch(`/api/decks/${deckId}`, { method: "DELETE" });
    window.location.href = "decks.html";
  } catch (error) {
    deckActionError.textContent = error.message || "Не удалось удалить колоду.";
    deckActionError.hidden = false;
    deleteDeckBtn.disabled = false;
  }
});

cancelEditCard.addEventListener("click", () => {
  editCardForm.hidden = true;
  editCardError.hidden = true;
});

editCardForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  editCardError.hidden = true;

  const cardId = editCardId.value;
  const word = editCardWord.value.trim();
  const translation = editCardTranslation.value.trim();
  const example = editCardExample.value.trim();

  if (!word || !translation) {
    editCardError.textContent = "Заполните слово и перевод.";
    editCardError.hidden = false;
    return;
  }

  const submitBtn = editCardForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    await apiFetch(`/api/decks/cards/${cardId}`, {
      method: "PATCH",
      body: JSON.stringify({
        word,
        translation,
        example: example || null,
      }),
    });
    editCardForm.hidden = true;
    await loadDeck();
  } catch (error) {
    editCardError.textContent = error.message;
    editCardError.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

loadDeck();
