# Cardly: трекер изучения иностранных слов

**Дисциплина:** Введение в интернет-технологии  
**Автор:** Конотоп И.Е.  
**Вариант:** собственная тема (согласована), группа Г («Учёт и статистика»)

## О проекте
Веб-сервис для изучения иностранных слов методом интервального повторения (SRS).  
Пользователь регистрируется, создаёт колоды по разным языкам, добавляет карточки (вручную или с помощью онлайн-словаря) и проходит тренировки. После каждой оценки («Снова», «Трудно», «Легко») сервер рассчитывает новый интервал и дату следующего показа карточки.

## Что уже реализовано
* **Интерфейс и адаптивность (ПР 1):** семантическая вёрстка (UTF-8), единый файл стилей `style.css` на Flexbox/Grid, доступность (навигация с клавиатуры, `skip-link`, `aria`-атрибуты), корректное отображение на мобильных экранах (от 360 px).
* **Интерактивность и внешний API (ПР 2):** клиентская фильтрация, поиск и сортировка колод, встроенная валидация форм с подсказками у полей (без `alert()`), асинхронное получение перевода через внешний JSON API (`MyMemory Translated`) с индикацией загрузки и обработкой сетевых ошибок.
* **Сервер, БД и безопасность (ПР 3):**
  * REST API на FastAPI с разделением на слои (`routes` → `services` → `repositories` → `models` + `schemas`).
  * Регистрация и аутентификация по JWT-токенам (`PyJWT`), хеширование паролей с солью через `Argon2` (`argon2-cffi`).
  * Проверка прав владельца на сервере для всех операций с колодами и карточками.
  * Параметризованные запросы через SQLAlchemy ORM (защита от SQL-инъекций).
  * Полный CRUD для колод и карточек, алгоритм интервального повторения (адаптированный SM-2), учёт недельной статистики и последних добавленных карточек.
  * Автоматические тесты на `pytest` (unit-тесты алгоритма SRS, API-тесты CRUD, статистики, валидации и безопасности).

## Стек технологий
* **Backend:** Python 3.10+, FastAPI, SQLAlchemy 2.0 (ORM), SQLite, Pydantic v2, PyJWT, Argon2 (`argon2-cffi`), `pytest`.
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API).
* **Внешний API:** MyMemory Translation API (`https://api.mymemory.translated.net`).

---

## Как запустить

Все команды выполняются из папки `backend/`:

```bash
cd backend
```

### 1. Виртуальное окружение и зависимости
Windows (PowerShell):
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Linux / macOS:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Переменные окружения
Скопируйте шаблон `.env.example` в `.env` и при необходимости замените `SECRET_KEY`:
```bash
cp .env.example .env
```

### 3. Наполнение базы демонстрационными данными
```bash
python seed.py
```
Будет создан тестовый пользователь и 15 колод с карточками:
* **Email:** `demo@example.com`
* **Пароль:** `password123`

### 4. Запуск сервера
```bash
uvicorn app.main:app --reload
```
После запуска приложение доступно в браузере по адресу `http://127.0.0.1:8000`, документация API (Swagger) — по адресу `http://127.0.0.1:8000/docs`.

### 5. Запуск тестов
```bash
pytest
```

---

## Структура базы данных и связи таблиц
Проект использует реляционную базу данных SQLite (файл `backend/vspomni.db`, при подключении включён `PRAGMA foreign_keys=ON`).

Схема связей (**«Один ко многим»**):  
`Users (1) ──< (N) Decks (1) ──< (N) Cards (1) ──< (N) ReviewLogs`  
`Users (1) ──< (N) ReviewLogs`

### 1. Таблица `users` (Пользователи)
Хранит данные учётных записей.
* `id` (`Integer`, PK) — уникальный идентификатор.
* `email` (`String(255)`, Unique, Not Null) — электронная почта (логин).
* `name` (`String(100)`, Not Null) — имя пользователя.
* `password_hash` (`String(255)`, Not Null) — хеш пароля (Argon2).
* `created_at` (`DateTime`, Not Null) — дата и время регистрации (UTC).

### 2. Таблица `decks` (Колоды)
Хранит колоды карточек, принадлежащие пользователям.
* `id` (`Integer`, PK) — уникальный идентификатор.
* `owner_id` (`Integer`, **FK → `users.id`**, Not Null) — владелец колоды (каскадное удаление колод при удалении пользователя).
* `title` (`String(255)`, Not Null) — название колоды.
* `language` (`String(50)`, Not Null) — код изучаемого языка (`en`, `de`, `es`, `fr`, `it`, `ja`, `zh`, `ko`).
* `description` (`String(500)`, Nullable) — описание колоды.
* `created_at` (`DateTime`, Not Null) — дата создания.

### 3. Таблица `cards` (Карточки)
Хранит слова, переводы и состояние интервального повторения (SRS).
* `id` (`Integer`, PK) — уникальный идентификатор.
* `deck_id` (`Integer`, **FK → `decks.id`**, Not Null) — колода, к которой относится карточка (каскадное удаление при удалении колоды).
* `word` (`String(100)`, Not Null) — иностранное слово или фраза.
* `translation` (`String(255)`, Not Null) — перевод.
* `example` (`String(255)`, Nullable) — пример использования.
* `status` (`String(50)`, Not Null, default `"new"`) — статус изучения (`new`, `learning`, `learned`).
* `created_at` (`DateTime`, Not Null) — дата и время добавления карточки.
* `interval_days` (`Integer`, Not Null, default `0`) — текущий интервал до следующего повторения (в днях).
* `ease_factor` (`Float`, Not Null, default `2.5`) — коэффициент лёгкости запоминания (минимум `1.3`).
* `repetitions` (`Integer`, Not Null, default `0`) — количество успешных повторений подряд.
* `next_review_at` (`DateTime`, Not Null) — дата и время следующего запланированного показа.
* `last_reviewed_at` (`DateTime`, Nullable) — дата и время последнего повторения.

### 4. Таблица `review_logs` (Журнал повторений)
Фиксирует каждое повторение карточки для подсчёта статистики активности за неделю.
* `id` (`Integer`, PK) — уникальный идентификатор.
* `user_id` (`Integer`, **FK → `users.id`**, `ON DELETE CASCADE`, Not Null) — пользователь, выполнивший повторение.
* `card_id` (`Integer`, **FK → `cards.id`**, `ON DELETE SET NULL`, Nullable) — карточка (при её удалении история повторений сохраняется).
* `grade` (`String(20)`, Not Null) — оценка ответа (`again`, `hard`, `easy`).
* `became_learned` (`Boolean`, Not Null, default `False`) — перешла ли карточка в статус `learned` на этом повторении.
* `reviewed_at` (`DateTime`, Not Null) — дата и время повторения.

---

## Структура проекта
```text
cardly/
├── backend/
│   ├── app/
│   │   ├── models/          # ORM-модели SQLAlchemy (user, deck, card, review_log)
│   │   ├── repositories/    # Слой работы с БД (users, decks, cards, reviews)
│   │   ├── routes/          # FastAPI-роутеры (auth, users, decks)
│   │   ├── schemas/         # Pydantic-схемы запросов и ответов
│   │   ├── services/        # Бизнес-логика (auth, decks, srs, stats)
│   │   ├── config.py        # Настройки из переменных окружения (.env)
│   │   ├── database.py      # Подключение к SQLite и сессии
│   │   ├── dependencies.py  # Проверка JWT-токена (get_current_user)
│   │   ├── main.py          # Точка входа FastAPI, middleware и статика
│   │   └── security.py      # Argon2 и JWT
│   ├── tests/               # Автотесты pytest
│   ├── .env.example         # Шаблон переменных окружения
│   ├── pytest.ini
│   ├── requirements.txt     # Зависимости Python
│   └── seed.py              # Наполнение БД демонстрационными данными
├── frontend/
│   ├── img/                 # Логотип и иконки
│   ├── js/                  # Модули Fetch API и логика страниц
│   ├── *.html               # Страницы приложения
│   └── style.css            # Общие стили
├── .gitignore
├── pyproject.toml
└── README.md
```
