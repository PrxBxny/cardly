from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from app.config import settings

ALGORITHM = "HS256"
password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    # Каждый раз получается другая строка: соль случайная и хранится внутри хеша
    return password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    # Хешировать пароль заново и сравнивать строки нельзя из за "соли", поэтому проверяет библиотека
    try:
        return password_hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def create_access_token(user_id: int) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    # sub (subject) это чей токен, exp это когда он перестаёт действовать.
    # Токен подписан, но не зашифрован: читать его может кто угодно, подделать нельзя
    payload = {"sub": str(user_id), "exp": expires_at}
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def decode_access_token(token: str) -> int | None:
    # Возвращает id пользователя или None, если токен неверный или просрочен
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        return int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None
