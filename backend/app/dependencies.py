from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app import security
from app.database import get_db
from app.models.user import User
from app.repositories import users as users_repo

# Достаёт токен из заголовка «Authorization: Bearer ...».
# Благодаря этому в Swagger (/docs) появляется кнопка Authorize
bearer_scheme = HTTPBearer(auto_error=False)


# Зависимость «кто делает запрос». Любой защищённый эндпоинт просто добавляет её в параметры
def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Требуется вход в аккаунт",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise unauthorized

    user_id = security.decode_access_token(credentials.credentials)
    if user_id is None:
        raise unauthorized

    user = users_repo.get_by_id(db, user_id)
    if user is None:  # токен верный, но пользователя уже удалили
        raise unauthorized

    return user
