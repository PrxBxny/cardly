// js/add.js

const cardForm = document.getElementById("card-form");
const cardDeck = document.getElementById("card-deck");
const cardWord = document.getElementById("card-word");
const cardTranslation = document.getElementById("card-translation");
const cardExample = document.getElementById("card-example");
const cardStatus = document.getElementById("card-status");

const deckForm = document.getElementById("new-deck");
const deckTitle = document.getElementById("deck-title");
const deckLanguage = document.getElementById("deck-language");
const deckDescription = document.getElementById("deck-description");
const deckStatus = document.getElementById("deck-status");

const DICT_LANG_MAP = { zh: "zh-CN" };

async function loadDecksIntoSelect() {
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
  } catch (error) {
    console.error("Не удалось загрузить колоды", error);
  }
}

cardForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  cardStatus.hidden = true;

  const word = cardWord.value.trim();
  const translation = cardTranslation.value.trim();
  const example = cardExample.value.trim();
  const deckId = cardDeck.value;

  if (!deckId) {
    alert("Сначала выберите или создайте колоду");
    return;
  }

  if (!word || !translation) {
    alert("Заполните слово и перевод");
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

    const recentList = document.getElementById("recent-list");
    const li = document.createElement("li");
    const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

    const strong = document.createElement("strong");
    strong.textContent = word;
    const time = document.createElement("time");
    time.textContent = date;

    li.append(strong, `, ${translation} `, time);
    recentList.prepend(li);

    if (recentList.children.length > 5) {
      recentList.lastElementChild.remove();
    }

    cardForm.reset();
    cardWord.focus();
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

  const title = deckTitle.value.trim();
  const language = deckLanguage.value;
  const description = deckDescription.value.trim();

  if (!title || !language) {
    alert("Заполните название и язык");
    return;
  }

  const submitBtn = deckForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    await apiFetch("/api/decks/", {
      method: "POST",
      body: JSON.stringify({ title, language, description: description || null }),
    });

    deckStatus.textContent = `Колода «${title}» создана!`;
    deckStatus.className = "message message-ok";
    deckStatus.hidden = false;
    deckForm.reset();

    loadDecksIntoSelect();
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
  if (!word) return;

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
    dictionaryStatus.textContent = "Перевод подставлен.";
  } catch {
    dictionaryStatus.textContent = "Не удалось получить перевод из словаря.";
  } finally {
    dictionaryButton.disabled = false;
  }
});

loadDecksIntoSelect();
