// js/train.js

// Получаем ID колоды из URL (например, train.html?id=3)
const urlParams = new URLSearchParams(window.location.search);
const deckId = urlParams.get('id');

if (!deckId) {
  window.location.href = 'decks.html'; // Если ID нет — на список колод
}

let cards = [];
let currentIndex = 0;
let results = { again: 0, hard: 0, easy: 0 };

const counter = document.getElementById("counter");
const sessionProgress = document.getElementById("session-progress");
const studyCard = document.getElementById("study-card");
const wordElement = document.getElementById("word");
const answerBlock = document.getElementById("answer");
const translationElement = document.getElementById("translation");
const exampleElement = document.getElementById("example");
const showAnswerButton = document.getElementById("show-answer");
const ratingBlock = document.getElementById("rating");
const ratingButtons = ratingBlock.querySelectorAll("button");
const resultBlock = document.getElementById("result");
const resultText = document.getElementById("result-text");
const restartButton = document.getElementById("restart");

// 1. Загрузка данных с сервера
async function loadTrainingData() {
  try {
    const deck = await apiFetch(`/api/decks/${deckId}`);
    document.getElementById("train-deck-title").textContent = deck.title;

    cards = await apiFetch(`/api/decks/${deckId}/due`);

    if (cards.length === 0) {
      studyCard.innerHTML = `
        <h2>Все слова выучены! 🎉</h2>
        <p>В этой колоде не осталось карточек для повторения.</p>
        <a class="btn btn-primary" href="add.html">Добавить новые слова</a>
      `;
      return;
    }

    showCard(); // Запускаем первую карточку
  } catch (error) {
    console.error("Ошибка загрузки:", error);
    studyCard.innerHTML = `<h2>Ошибка загрузки</h2><p>Колода не найдена или произошла ошибка сети.</p>`;
  }
}

// Показывает текущую карточку
function showCard() {
  const card = cards[currentIndex];
  wordElement.textContent = card.word;
  translationElement.textContent = card.translation;
  exampleElement.textContent = card.example || ""; // Если примера нет, оставляем пустоту

  answerBlock.hidden = true;
  ratingBlock.hidden = true;
  showAnswerButton.hidden = false;

  counter.textContent = "Карточка " + (currentIndex + 1) + " из " + cards.length;
  sessionProgress.max = cards.length;
  sessionProgress.value = currentIndex;
}

function showAnswer() {
  answerBlock.hidden = false;
  showAnswerButton.hidden = true;
  ratingBlock.hidden = false;
  ratingButtons[0].focus();
}

// 2. Сохранение оценки в базу
async function rateCard(grade) {
  const currentCard = cards[currentIndex];

  try {
    // Отправляем запрос на бэкенд
    await apiFetch(`/api/decks/cards/${currentCard.id}/review`, {
      method: "POST",
      body: JSON.stringify({ grade: grade })
    });
  } catch (error) {
    console.error("Не удалось сохранить прогресс", error);
  }

  // Перелистываем дальше
  results[grade]++;
  currentIndex++;

  if (currentIndex < cards.length) {
    showCard();
    showAnswerButton.focus();
  } else {
    showResult();
  }
}

function showResult() {
  studyCard.hidden = true;
  resultBlock.hidden = false;
  counter.textContent = "Все карточки пройдены";
  sessionProgress.value = cards.length;
  resultText.textContent = `Повторено: ${cards.length}. Снова: ${results.again}, трудно: ${results.hard}, легко: ${results.easy}.`;
  restartButton.focus();
}

function restart() {
  currentIndex = 0;
  results = { again: 0, hard: 0, easy: 0 };
  resultBlock.hidden = true;
  studyCard.hidden = false;
  showCard();
}

showAnswerButton.addEventListener("click", showAnswer);
restartButton.addEventListener("click", restart);
for (const button of ratingButtons) {
  button.addEventListener("click", () => rateCard(button.dataset.grade));
}

// Запуск
loadTrainingData();