from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings

# Engine: подключение к базе. check_same_thread нужен для SQLite в FastAPI,
# потому что запросы обрабатываются в разных потоках
engine = create_engine(settings.database_url, connect_args={"check_same_thread": False})


# SQLite по умолчанию не проверяет внешние ключи, включаем проверку при каждом подключении
@event.listens_for(engine, "connect")
def enable_foreign_keys(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


# Фабрика сессий: сессия это «разговор» с базой в рамках одного запроса
SessionLocal = sessionmaker(bind=engine, autoflush=False)


# Базовый класс для всех моделей (таблиц)
class Base(DeclarativeBase):
    pass


# Зависимость FastAPI: выдаёт сессию на время запроса и закрывает её в конце
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
