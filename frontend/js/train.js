// js/train.js

const urlParams = new URLSearchParams(window.location.search);
const rawDeckId = urlParams.get("id");
const deckId = rawDeckId && /^\d+$/.test(rawDeckId) ? rawDeckId : null;

let cards = [];
let currentIndex = 0;
let results = { again: 0, hard: 0, easy: 0 };

const trainLead = document.getElementById("train-lead");
const counter = document.getElementById("counter");
const sessionProgress = document.getElementById("session-progress");
const deckPicker = document.getElementById("deck-picker");
const trainDeckList = document.getElementById("train-deck-list");
const trainEmpty = document.getElementById("train-empty");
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
const backToDeckLink = document.getElementById("back-to-deck");

if (backToDeckLink && deckId) {
  backToDeckLink.href = `deck.html?id=${deckId}`;
}

function renderStudyMessage(titleText, bodyText, links = []) {
  studyCard.replaceChildren();

  const h2 = document.createElement("h2");
  h2.textContent = titleText;
  studyCard.appendChild(h2);

  const p = document.createElement("p");
  p.textContent = bodyText;
  studyCard.appendChild(p);

  if (links.length > 0) {
    const actions = document.createElement("div");
    actions.className = "form-actions";
    actions.style.justifyContent = "center";

    for (const item of links) {
      const a = document.createElement("a");
      a.className = item.className;
      a.href = item.href;
      a.textContent = item.text;
      actions.appendChild(a);
    }
    studyCard.appendChild(actions);
  }
}

async function loadDeckPicker() {
  trainLead.textContent = "Выберите колоду, чтобы начать повторение карточек.";
  counter.hidden = true;
  sessionProgress.hidden = true;
  studyCard.hidden = true;
  resultBlock.hidden = true;
  deckPicker.hidden = false;

  try {
    const decks = await apiFetch("/api/decks/");
    trainDeckList.replaceChildren();

    if (decks.length === 0) {
      trainEmpty.hidden = false;
      return;
    }

    trainEmpty.hidden = true;
    decks.sort((a, b) => b.due_cards - a.due_cards);

    for (const deck of decks) {
      const li = document.createElement("li");
      li.className = "deck-card";

      const body = document.createElement("div");
      body.className = "deck-body";

      const h2 = document.createElement("h2");
      h2.className = "deck-title";
      const titleLink = document.createElement("a");
      titleLink.href = deck.due_cards > 0 ? `train.html?id=${deck.id}` : `deck.html?id=${deck.id}`;
      titleLink.textContent = deck.title;
      h2.appendChild(titleLink);

      const meta = document.createElement("p");
      meta.className = "deck-meta";
      meta.textContent = `К повторению: ${deck.due_cards} · Всего карточек: ${deck.total_cards}`;

      const actionBtn = document.createElement("a");
      actionBtn.className =
        deck.due_cards > 0 ? "btn btn-primary btn-small" : "btn btn-secondary btn-small";
      actionBtn.href = deck.due_cards > 0 ? `train.html?id=${deck.id}` : `deck.html?id=${deck.id}`;
      actionBtn.textContent = deck.due_cards > 0 ? "Тренировать" : "Открыть колоду";

      body.append(h2, meta, actionBtn);
      li.appendChild(body);
      trainDeckList.appendChild(li);
    }
  } catch (error) {
    console.error("Ошибка загрузки списка колод:", error);
    trainEmpty.textContent = error.message || "Не удалось загрузить колоды. Попробуйте обновить страницу.";
    trainEmpty.className = "message message-error";
    trainEmpty.hidden = false;
  }
}

async function loadTrainingData() {
  currentIndex = 0;
  results = { again: 0, hard: 0, easy: 0 };
  deckPicker.hidden = true;
  resultBlock.hidden = true;
  counter.hidden = false;
  sessionProgress.hidden = false;
  studyCard.hidden = false;

  try {
    const deck = await apiFetch(`/api/decks/${deckId}`);
    document.getElementById("train-deck-title").textContent = deck.title;

    cards = await apiFetch(`/api/decks/${deckId}/due`);

    if (cards.length === 0) {
      counter.textContent = "Карточек к повторению: 0";
      sessionProgress.max = 1;
      sessionProgress.value = 1;
      renderStudyMessage(
        "На сегодня всё повторено! 🎉",
        "В этой колоде пока нет карточек, которым пора на повторение.",
        [
          { className: "btn btn-primary", href: `deck.html?id=${deckId}`, text: "Открыть колоду" },
          { className: "btn btn-secondary", href: "add.html", text: "Добавить слова" },
        ]
      );
      return;
    }

    showCard();
  } catch (error) {
    console.error("Ошибка загрузки:", error);
    renderStudyMessage(
      "Ошибка загрузки",
      error.message || "Колода не найдена или произошла ошибка сети.",
      [{ className: "btn btn-secondary", href: "decks.html", text: "К списку колод" }]
    );
  }
}

function showCard() {
  const card = cards[currentIndex];
  wordElement.textContent = card.word;
  translationElement.textContent = card.translation;
  exampleElement.textContent = card.example || "";

  const hints = card.interval_hints || {
    again: "сегодня",
    hard: "через 1 день",
    easy: "через 4 дня",
  };
  for (const button of ratingButtons) {
    const small = button.querySelector("small");
    if (small && hints[button.dataset.grade]) {
      small.textContent = hints[button.dataset.grade];
    }
  }

  answerBlock.hidden = true;
  ratingBlock.hidden = true;
  showAnswerButton.hidden = false;

  counter.textContent = `Карточка ${currentIndex + 1} из ${cards.length}`;
  sessionProgress.max = cards.length;
  sessionProgress.value = currentIndex;
}

function showAnswer() {
  answerBlock.hidden = false;
  showAnswerButton.hidden = true;
  ratingBlock.hidden = false;
  ratingButtons[0].focus();
}

async function rateCard(grade) {
  const currentCard = cards[currentIndex];

  for (const btn of ratingButtons) {
    btn.disabled = true;
  }

  try {
    await apiFetch(`/api/decks/cards/${currentCard.id}/review`, {
      method: "POST",
      body: JSON.stringify({ grade }),
    });

    results[grade]++;

    if (grade === "again") {
      cards.push({
        ...currentCard,
        interval_hints: {
          again: "сегодня",
          hard: "через 1 день",
          easy: "через 4 дня",
        },
      });
    }

    currentIndex++;

    if (currentIndex < cards.length) {
      showCard();
      showAnswerButton.focus();
    } else {
      showResult();
    }
  } catch (error) {
    console.error("Не удалось сохранить прогресс", error);
    alert(error.message || "Не удалось сохранить оценку. Попробуйте ещё раз.");
  } finally {
    for (const btn of ratingButtons) {
      btn.disabled = false;
    }
  }
}

function showResult() {
  studyCard.hidden = true;
  resultBlock.hidden = false;
  counter.textContent = "Все карточки пройдены";
  sessionProgress.value = cards.length;
  const totalAnswers = results.again + results.hard + results.easy;
  resultText.textContent = `Ответов за тренировку: ${totalAnswers}. Снова: ${results.again}, трудно: ${results.hard}, легко: ${results.easy}.`;
  restartButton.focus();
}

showAnswerButton.addEventListener("click", showAnswer);
restartButton.addEventListener("click", loadTrainingData);
for (const button of ratingButtons) {
  button.addEventListener("click", () => rateCard(button.dataset.grade));
}

if (rawDeckId !== null && !deckId) {
  window.location.replace("train.html");
} else if (!deckId) {
  loadDeckPicker();
} else {
  loadTrainingData();
}
