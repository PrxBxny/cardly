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

// 1. Загружаем колоды в выпадающий список
async function loadDecksIntoSelect() {
  try {
    const decks = await apiFetch('/api/decks/');
    cardDeck.innerHTML = ''; // Очищаем старые захардкоженные option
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

// 2. Отправка новой карточки
cardForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  cardStatus.hidden = true;

  const word = cardWord.value.trim();
  const translation = cardTranslation.value.trim();
  const example = cardExample.value.trim();
  const deckId = cardDeck.value;

  if (!word || !translation) {
    alert("Заполните слово и перевод");
    return;
  }

  try {
    await apiFetch(`/api/decks/${deckId}/cards`, {
      method: "POST",
      body: JSON.stringify({ word, translation, example: example || null })
    });

    // Показываем успех
    cardStatus.textContent = `Карточка «${word}» успешно добавлена!`;
    cardStatus.className = "message message-ok"; // Явно ставим зеленый стиль
    cardStatus.hidden = false;

    // Добавляем в список "Последние добавленные"
    const recentList = document.getElementById("recent-list");
    const li = document.createElement("li");
    const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

    // Используем textContent для безопасности, чтобы не сломать верстку
    li.innerHTML = `<strong>${word}</strong>, ${translation} <time>${date}</time>`;
    recentList.prepend(li);

    // Оставляем только 5 последних
    if (recentList.children.length > 5) {
      recentList.lastElementChild.remove();
    }

    cardForm.reset();
    cardWord.focus(); // Возвращаем фокус в первое поле для удобства

  } catch (error) {
    cardStatus.textContent = error.message;
    cardStatus.className = "message message-error"; // Красный стиль
    cardStatus.hidden = false;
  }
});

// 3. Отправка новой колоды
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

  try {
    await apiFetch('/api/decks/', {
      method: "POST",
      body: JSON.stringify({ title, language, description: description || null })
    });

    deckStatus.textContent = `Колода «${title}» создана!`;
    deckStatus.hidden = false;
    deckForm.reset();

    // Обновляем список колод в первой форме
    loadDecksIntoSelect();
  } catch (error) {
    deckStatus.textContent = error.message;
    deckStatus.className = "message message-error";
    deckStatus.hidden = false;
  }
});

// Внешний API словаря (оставляем твой старый код без изменений)
const dictionaryButton = document.getElementById("dictionary-button");
const dictionaryStatus = document.getElementById("dictionary-status");

dictionaryButton.addEventListener("click", async () => {
  const word = cardWord.value.trim();
  if (!word) return;

  const language = cardDeck.selectedOptions[0]?.dataset.lang || "en";
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=${language}|ru`;

  dictionaryButton.disabled = true;
  dictionaryStatus.textContent = "Ищем перевод…";

  try {
    const res = await fetch(url);
    const data = await res.json();
    cardTranslation.value = data.responseData.translatedText;
    dictionaryStatus.textContent = "Перевод подставлен.";
  } catch (e) {
    dictionaryStatus.textContent = "Ошибка получения перевода.";
  } finally {
    dictionaryButton.disabled = false;
  }
});

// Запуск при загрузке страницы
loadDecksIntoSelect();