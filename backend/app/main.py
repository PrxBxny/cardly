import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app import models  # (импорт нужен, чтобы таблицы попали в Base.metadata)
from app.config import settings
from app.database import Base, engine
from app.routes import auth, users, decks

# Создаём таблицы, которых ещё нет в базе
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Вспомни")

# Разрешаем запросы со страницы фронтенда (другой порт = другой origin).
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(decks.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend"))

# Монтируем папку. html=True позволяет автоматически отдавать index.html при заходе на корень
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
