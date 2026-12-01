from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import datetime


# Что присылает клиент при регистрации
class UserCreate(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=8, max_length=128)


# Что присылает клиент при входе
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Что сервер отвечает про пользователя. Поля password_hash здесь нет,
# поэтому наружу оно не попадёт, даже если есть в модели
class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)  # разрешает читать данные из объекта модели

    id: int
    email: EmailStr
    name: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"