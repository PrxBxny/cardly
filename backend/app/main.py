import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine
from app.routes import auth, decks, users

# Создаём таблицы, которых ещё нет в базе
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Вспомни")

FIELD_LABELS = {
    "email": "Электронная почта",
    "name": "Имя",
    "password": "Пароль",
    "title": "Название",
    "language": "Язык",
    "description": "Описание",
    "word": "Слово",
    "translation": "Перевод",
    "example": "Пример",
    "grade": "Оценка",
}


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        loc = err.get("loc", ())
        field = str(loc[-1]) if loc else ""
        label = FIELD_LABELS.get(field, field or "Поле")
        err_type = err.get("type", "")
        ctx = err.get("ctx", {})
        raw_msg = str(err.get("msg", ""))

        if err_type == "missing":
            msg = f"{label}: обязательное поле"
        elif err_type == "string_too_short":
            msg = f"{label}: минимум {ctx.get('min_length', 1)} симв."
        elif err_type == "string_too_long":
            msg = f"{label}: максимум {ctx.get('max_length', '')} симв."
        elif err_type == "string_pattern_mismatch":
            msg = f"{label}: недопустимое значение"
        elif err_type == "value_error":
            if field == "email":
                msg = "Введите корректный адрес электронной почты"
            else:
                clean = raw_msg.removeprefix("Value error, ")
                msg = f"{label}: {clean}" if label else clean
        else:
            msg = f"{label}: некорректное значение"

        errors.append({"loc": list(loc), "msg": msg, "type": err_type})

    return JSONResponse(status_code=422, content={"detail": errors})


allowed_origins = [
    origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(decks.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


frontend_path = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "frontend")
)

# Монтируем папку. html=True позволяет автоматически отдавать index.html при заходе на корень
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
