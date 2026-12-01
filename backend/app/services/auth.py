from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import security
from app.models.user import User
from app.repositories import users as users_repo


# Сервис ничего не знает про HTTP: он сообщает о проблемах своими исключениями,
# а превращает их в коды ответа уже слой routes
class EmailAlreadyExists(Exception):
    pass


class InvalidCredentials(Exception):
    pass


def register_user(db: Session, email: str, name: str, password: str) -> User:
    email = email.strip().lower()

    if users_repo.get_by_email(db, email) is not None:
        raise EmailAlreadyExists()

    password_hash = security.hash_password(password)
    try:
        return users_repo.create(db, email, name.strip(), password_hash)
    except IntegrityError:
        # Два запроса с одной почтой пришли одновременно: уникальность гарантирует сама база
        db.rollback()
        raise EmailAlreadyExists()


def login_user(db: Session, email: str, password: str) -> str:
    user = users_repo.get_by_email(db, email.strip().lower())

    if user is None or not security.verify_password(password, user.password_hash):
        raise InvalidCredentials()

    return security.create_access_token(user.id)
