from app.database import SessionLocal, engine, Base
from app.models import User, Deck, Card
from app.security import hash_password

def seed_database():
    # Создаем таблицы, если их нет
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Проверяем, есть ли уже демо-пользователь
    demo_user = db.query(User).filter(User.email == "demo@example.com").first()
    if demo_user:
        print("Демо-данные уже существуют. Пропускаем.")
        db.close()
        return

    # 1. Создаем пользователя
    demo_user = User(
        email="demo@example.com",
        name="Демо Пользователь",
        password_hash=hash_password("password123")
    )
    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)

    # 2. Список колод для создания (название, язык, описание, список слов)
    decks_data = [
        ("Английский: базовая лексика B1", "en", "120 слов для уровня B1", [
            ("achieve", "достигать", "She worked hard to achieve her goal."),
            ("reliable", "надёжный", "He is a reliable friend."),
            ("experience", "опыт", "I have a lot of experience."),
            ("improve", "улучшать", "I want to improve my English.")
        ]),
        ("Немецкий: глаголы с предлогами", "de", "Глаголы с фиксированными предлогами", [
            ("warten auf", "ждать (кого-то/что-то)", "Ich warte auf den Bus."),
            ("sich freuen auf", "радоваться (предстоящему)", "Ich freue mich auf den Urlaub."),
            ("denken an", "думать о", "Ich denke an dich.")
        ]),
        ("Испанский: еда и рестораны", "es", "Слова для похода в кафе", [
            ("la cuenta", "счёт", "La cuenta, por favor."),
            ("el camarero", "официант", "El camarero es muy amable."),
            ("delicioso", "вкусный", "La comida está deliciosa.")
        ]),
        ("Французский: первые 100 слов", "fr", "Базовые слова", [
            ("merci beaucoup", "большое спасибо", "Merci beaucoup pour votre aide."),
            ("bonjour", "здравствуйте", "Bonjour, comment ça va?"),
            ("au revoir", "до свидания", "Au revoir et bonne journée.")
        ]),
        ("Японский: хирагана", "ja", "Японская азбука", [
            ("あ", "«а»", "Аса (утро)"),
            ("い", "«и»", "Ину (собака)"),
            ("う", "«у»", "Уми (море)")
        ]),
        ("Китайский: HSK 1", "zh", "Базовые иероглифы", [
            ("你好", "привет", "Nǐ hǎo"),
            ("谢谢", "спасибо", "Xièxiè"),
            ("再见", "до свидания", "Zàijiàn")
        ]),
        ("Итальянский: путешествия", "it", "В аэропорту и отеле", [
            ("aeroporto", "аэропорт", "Dov'è l'aeroporto?"),
            ("albergo", "отель", "Cerco un albergo."),
            ("biglietto", "билет", "Un biglietto per Roma.")
        ]),
        ("Корейский: базовые слова", "ko", "Приветствия", [
            ("안녕하세요", "здравствуйте", "Annyeonghaseyo"),
            ("감사합니다", "спасибо", "Gamsahamnida"),
            ("네", "да", "Ne")
        ])
    ]

    # Создаем колоды (нам нужно 15, добавим остальные просто с пустыми карточками)
    for i in range(15):
        if i < len(decks_data):
            title, lang, desc, cards = decks_data[i]
        else:
            title, lang, desc, cards = f"Тестовая колода {i+1}", "en", "Описание колоды", []

        new_deck = Deck(title=title, language=lang, description=desc, owner_id=demo_user.id)
        db.add(new_deck)
        db.commit()
        db.refresh(new_deck)

        # Добавляем карточки в колоду
        for word, trans, ex in cards:
            new_card = Card(word=word, translation=trans, example=ex, deck_id=new_deck.id)
            db.add(new_card)
        db.commit()

    print("База данных успешно заполнена! Логин: demo@example.com, Пароль: password123")
    db.close()

if __name__ == "__main__":
    seed_database()