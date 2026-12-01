# Берем официальный облегченный образ Python
FROM python:3.11-slim

# Запрещаем Python писать байт-код и включаем вывод логов в консоль
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Устанавливаем рабочую директорию внутри контейнера
WORKDIR /app

# Сначала копируем только requirements.txt, чтобы Docker закешировал установку зависимостей
COPY backend/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

# Копируем код бэкенда и фронтенда
COPY backend /app/backend
COPY frontend /app/frontend

# Переходим в папку бэкенда для запуска
WORKDIR /app/backend

# Открываем порт
EXPOSE 8000

# Команда запуска сервера (0.0.0.0 обязательно для Docker)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]