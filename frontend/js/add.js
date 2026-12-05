const cardForm = document.getElementById("card-form");
const cardDeck = document.getElementById("card-deck");
const cardWord = document.getElementById("card-word");
const cardTranslation = document.getElementById("card-translation");
const cardExample = document.getElementById("card-example");
const cardStatus = document.getElementById("card-status");

const cardDeckError = document.getElementById("card-deck-error");
const cardWordError = document.getElementById("card-word-error");
const cardTranslationError = document.getElementById("card-translation-error");
const cardExampleError = document.getElementById("card-example-error");

const deckForm = document.getElementById("new-deck");
const deckTitle = document.getElementById("deck-title");
const deckLanguage = document.getElementById("deck-language");
const deckDescription = document.getElementById("deck-description");
const deckStatus = document.getElementById("deck-status");

const deckTitleError = document.getElementById("deck-title-error");
const deckLanguageError = document.getElementById("deck-language-error");
const deckDescriptionError = document.getElementById("deck-description-error");

const addedCountEl = document.getElementById("added-count");
const reviewedCountEl = document.getElementById("reviewed-count");
const learnedCountEl = document.getElementById("learned-count");
const recentList = document.getElementById("recent-list");

const DICT_LANG_MAP = { zh: "zh-CN" };
const urlParams = new URLSearchParams(window.location.search);
const preselectDeckId = urlParams.get("deck_id");

function setFieldError(field, errorEl, message) {
  if (field) field.setAttribute("aria-invalid", "true");
  if (errorEl) errorEl.textContent = message;
}

function clearFieldError(field, errorEl) {
  if (field) field.removeAttribute("aria-invalid");
  if (errorEl) errorEl.textContent = "";
}

function bindClearOnInput(field, errorEl, eventName = "input") {
  if (!field) return;
  field.addEventListener(eventName, () => clearFieldError(field, errorEl));
}

bindClearOnInput(cardDeck, cardDeckError, "change");
bindClearOnInput(cardWord, cardWordError);
bindClearOnInput(cardTranslation, cardTranslationError);
bindClearOnInput(cardExample, cardExampleError);
bindClearOnInput(deckTitle, deckTitleError);
bindClearOnInput(deckLanguage, deckLanguageError, "change");
bindClearOnInput(deckDescription, deckDescriptionError);

function parseUtcDate(isoString) {
  if (!isoString) return null;
  const hasTz = isoString.endsWith("Z") || isoString.includes("+");
  return new Date(hasTz ? isoString : `${isoString}Z`);
}

function renderRecentCards(cards) {
  recentList.innerHTML = "";

  if (cards.length === 0) {
    const li = document.createElement("li");
    li.className = "deck-progress";
    li.textContent = "Вы ещё не добавляли карточки.";
    recentList.appendChild(li);
    return;
  }

  for (const card of cards) {
    const li = document.createElement("li");

    const strong = document.createElement("strong");
    strong.textContent = card.word;

    const dateObj = parseUtcDate(card.created_at);
    const formattedDate = dateObj
      ? dateObj.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })
      : "";

    const time = document.createElement("time");
    if (card.created_at) {
      time.dateTime = card.created_at;
    }
    time.textContent = formattedDate;

    li.append(strong, `, ${card.translation} `, time);
    recentList.appendChild(li);
  }
}

async function loadActivity() {
  try {
    const activity = await apiFetch("/api/me/activity");
    addedCountEl.textContent = activity.weekly.added;
    reviewedCountEl.textContent = activity.weekly.reviewed;
    learnedCountEl.textContent = activity.weekly.learned;
    renderRecentCards(activity.recent_cards);
  } catch (error) {
    console.error("Не удалось загрузить статистику недели", error);
  }
}

async function loadDecksIntoSelect(selectedId = preselectDeckId) {
  try {
    const decks = await apiFetch("/api/decks/");
    cardDeck.innerHTML = "";

    if (decks.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "Сначала создайте колоду";
      cardDeck.appendChild(option);
      return;
    }

    for (const deck of decks) {
      const option = document.createElement("option");
      option.value = deck.id;
      option.textContent = deck.title;
      option.dataset.lang = deck.language;
      cardDeck.appendChild(option);
    }

    if (selectedId && decks.some((d) => String(d.id) === String(selectedId))) {
      cardDeck.value = String(selectedId);
    }
  } catch (error) {
    console.error("Не удалось загрузить колоды", error);
  }
}

cardForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  cardStatus.hidden = true;

  clearFieldError(cardDeck, cardDeckError);
  clearFieldError(cardWord, cardWordError);
  clearFieldError(cardTranslation, cardTranslationError);
  clearFieldError(cardExample, cardExampleError);

  const word = cardWord.value.trim();
  const translation = cardTranslation.value.trim();
  const example = cardExample.value.trim();
  const deckId = cardDeck.value;

  let firstInvalid = null;

  if (!deckId) {
    setFieldError(cardDeck, cardDeckError, "Сначала выберите или создайте колоду.");
    firstInvalid = firstInvalid || cardDeck;
  }

  if (!word) {
    setFieldError(cardWord, cardWordError, "Введите слово.");
    firstInvalid = firstInvalid || cardWord;
  } else if (word.length > 100) {
    setFieldError(cardWord, cardWordError, "Слово не должно быть длиннее 100 символов.");
    firstInvalid = firstInvalid || cardWord;
  }

  if (!translation) {
    setFieldError(cardTranslation, cardTranslationError, "Введите перевод.");
    firstInvalid = firstInvalid || cardTranslation;
  } else if (translation.length > 225) {
    setFieldError(cardTranslation, cardTranslationError, "Перевод не должен быть длиннее 225 символов.");
    firstInvalid = firstInvalid || cardTranslation;
  }

  if (example.length > 255) {
    setFieldError(cardExample, cardExampleError, "Пример не должен быть длиннее 255 символов.");
    firstInvalid = firstInvalid || cardExample;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const submitBtn = cardForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    await apiFetch(`/api/decks/${deckId}/cards`, {
      method: "POST",
      body: JSON.stringify({ word, translation, example: example || null }),
    });

    cardStatus.textContent = `Карточка «${word}» успешно добавлена!`;
    cardStatus.className = "message message-ok";
    cardStatus.hidden = false;

    cardWord.value = "";
    cardTranslation.value = "";
    cardExample.value = "";
    cardWord.focus();

    await loadActivity();
  } catch (error) {
    cardStatus.textContent = error.message;
    cardStatus.className = "message message-error";
    cardStatus.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

deckForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  deckStatus.hidden = true;

  clearFieldError(deckTitle, deckTitleError);
  clearFieldError(deckLanguage, deckLanguageError);
  clearFieldError(deckDescription, deckDescriptionError);

  const title = deckTitle.value.trim();
  const language = deckLanguage.value;
  const description = deckDescription.value.trim();

  let firstInvalid = null;

  if (!title) {
    setFieldError(deckTitle, deckTitleError, "Введите название колоды.");
    firstInvalid = firstInvalid || deckTitle;
  } else if (title.length < 3) {
    setFieldError(deckTitle, deckTitleError, "Название должно быть не короче 3 символов.");
    firstInvalid = firstInvalid || deckTitle;
  } else if (title.length > 100) {
    setFieldError(deckTitle, deckTitleError, "Название не должно быть длиннее 100 символов.");
    firstInvalid = firstInvalid || deckTitle;
  }

  if (!language) {
    setFieldError(deckLanguage, deckLanguageError, "Выберите изучаемый язык.");
    firstInvalid = firstInvalid || deckLanguage;
  }

  if (description.length > 500) {
    setFieldError(deckDescription, deckDescriptionError, "Описание не должно быть длиннее 500 символов.");
    firstInvalid = firstInvalid || deckDescription;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const submitBtn = deckForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    const created = await apiFetch("/api/decks/", {
      method: "POST",
      body: JSON.stringify({ title, language, description: description || null }),
    });

    deckStatus.textContent = `Колода «${title}» создана!`;
    deckStatus.className = "message message-ok";
    deckStatus.hidden = false;
    deckForm.reset();

    await loadDecksIntoSelect(created.id);
    clearFieldError(cardDeck, cardDeckError);
  } catch (error) {
    deckStatus.textContent = error.message;
    deckStatus.className = "message message-error";
    deckStatus.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

const dictionaryButton = document.getElementById("dictionary-button");
const dictionaryStatus = document.getElementById("dictionary-status");

dictionaryButton.addEventListener("click", async () => {
  const word = cardWord.value.trim();
  if (!word) {
    setFieldError(cardWord, cardWordError, "Сначала введите слово для перевода.");
    cardWord.focus();
    return;
  }

  const rawLang = cardDeck.selectedOptions[0]?.dataset.lang || "en";
  const language = DICT_LANG_MAP[rawLang] || rawLang;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=${language}|ru`;

  dictionaryButton.disabled = true;
  dictionaryStatus.textContent = "Ищем перевод…";

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (!translated || (data.responseStatus && data.responseStatus !== 200)) {
      throw new Error("Empty translation");
    }
    cardTranslation.value = translated;
    clearFieldError(cardTranslation, cardTranslationError);
    dictionaryStatus.textContent = "Перевод подставлен.";
  } catch {
    dictionaryStatus.textContent = "Не удалось получить перевод из словаря.";
  } finally {
    dictionaryButton.disabled = false;
  }
});

loadDecksIntoSelect();
loadActivity();
