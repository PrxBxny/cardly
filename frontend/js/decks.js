// js/decks.js

const filtersForm = document.getElementById("filters");
const searchInput = document.getElementById("search");
const languageSelect = document.getElementById("language");
const sortSelect = document.getElementById("sort");
const deckList = document.getElementById("deck-list");
const resultCount = document.getElementById("result-count");
const emptyMessage = document.getElementById("empty-message");

let allDecks = [];

function createDeckCard(deck) {
  const percent =
    deck.total_cards > 0 ? Math.round((deck.learned_cards / deck.total_cards) * 100) : 0;

  const li = document.createElement("li");
  li.className = "deck-card";
  li.dataset.title = deck.title;
  li.dataset.language = deck.language;
  li.dataset.progress = String(percent);
  li.dataset.size = String(deck.total_cards);

  const body = document.createElement("div");
  body.className = "deck-body";

  const h2 = document.createElement("h2");
  h2.className = "deck-title";
  const a = document.createElement("a");
  a.href = `deck.html?id=${deck.id}`;
  a.textContent = deck.title;
  h2.appendChild(a);

  const meta = document.createElement("p");
  meta.className = "deck-meta";
  meta.textContent = `Карточек: ${deck.total_cards} · К повторению: ${deck.due_cards}`;

  const progress = document.createElement("progress");
  progress.value = percent;
  progress.max = 100;
  progress.setAttribute("aria-label", `Выучено ${percent}%`);

  const progressText = document.createElement("p");
  progressText.className = "deck-progress";
  progressText.textContent = `Выучено ${deck.learned_cards} из ${deck.total_cards}`;

  body.append(h2, meta, progress, progressText);
  li.append(body);

  return li;
}

async function loadDecks() {
  try {
    allDecks = await apiFetch("/api/decks/");
    deckList.innerHTML = "";

    for (const deck of allDecks) {
      deckList.appendChild(createDeckCard(deck));
    }

    updateCatalog();
  } catch (error) {
    console.error("Ошибка загрузки:", error);
    deckList.innerHTML = "";
    resultCount.textContent = "0";
    emptyMessage.textContent = error.message || "Не удалось загрузить колоды. Обновите страницу.";
    emptyMessage.className = "message message-error";
    emptyMessage.hidden = false;
  }
}

function sortCards(cards, mode) {
  if (mode === "title") {
    cards.sort((a, b) => a.dataset.title.localeCompare(b.dataset.title, "ru"));
  } else if (mode === "progress") {
    cards.sort((a, b) => Number(b.dataset.progress) - Number(a.dataset.progress));
  } else if (mode === "size") {
    cards.sort((a, b) => Number(b.dataset.size) - Number(a.dataset.size));
  }
  for (const card of cards) {
    deckList.appendChild(card);
  }
}

function updateCatalog() {
  const query = searchInput.value.trim().toLowerCase();
  const language = languageSelect.value;
  const cards = Array.from(deckList.children);
  let visibleCount = 0;

  for (const card of cards) {
    const titleMatches = card.dataset.title.toLowerCase().includes(query);
    const languageMatches = language === "" || card.dataset.language === language;
    card.hidden = !(titleMatches && languageMatches);
    if (!card.hidden) visibleCount++;
  }

  sortCards(cards, sortSelect.value);
  resultCount.textContent = visibleCount;
  emptyMessage.textContent = "Ничего не найдено. Измените запрос или выберите другой язык.";
  emptyMessage.className = "message";
  emptyMessage.hidden = visibleCount > 0;
}

filtersForm.addEventListener("submit", (e) => {
  e.preventDefault();
  updateCatalog();
});
searchInput.addEventListener("input", updateCatalog);
languageSelect.addEventListener("change", updateCatalog);
sortSelect.addEventListener("change", updateCatalog);

loadDecks();
