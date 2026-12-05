from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.stats import UserActivityRead
from app.schemas.user import UserRead
from app.services import stats as stats_service

router = APIRouter(prefix="/api", tags=["users"])


@router.get("/me", response_model=UserRead)
def read_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/me/stats")
def get_my_stats(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    """Возвращает статистику текущего пользователя"""
    return stats_service.get_user_stats(db, current_user.id)


@router.get("/me/activity", response_model=UserActivityRead)
def get_my_activity(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    """Возвращает итоги за 7 дней и последние добавленные карточки"""
    return stats_service.get_user_activity(db, current_user.id)
