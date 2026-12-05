from app.database import Base, SessionLocal, engine
from app.models import Card, Deck, User
from app.security import hash_password


def seed_database():
    # Создаём таблицы, если их нет
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Проверяем, есть ли уже демо-пользователь
    demo_user = db.query(User).filter(User.email == "demo@example.com").first()
    if demo_user:
        print("Демо-данные уже существуют. Пропускаем.")
        db.close()
        return

    # 1. Создаём пользователя
    demo_user = User(
        email="demo@example.com",
        name="Демо Пользователь",
        password_hash=hash_password("password123"),
    )
    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)

    # 2. 15 осмысленных колод с карточками
    decks_data = [
        (
            "Английский: базовая лексика B1",
            "en",
            "Повседневные глаголы и прилагательные для уровня Intermediate",
            [
                ("achieve", "достигать", "She worked hard to achieve her goal."),
                ("reliable", "надёжный", "He is a reliable friend."),
                (
                    "experience",
                    "опыт",
                    "I have a lot of experience in web development.",
                ),
                ("improve", "улучшать", "I want to improve my English."),
            ],
        ),
        (
            "Английский: IT и разработка",
            "en",
            "Термины из документации, собеседований и рабочих задач",
            [
                ("deploy", "развёртывать", "We deploy new releases every Friday."),
                ("latency", "задержка", "Caching significantly reduced API latency."),
                (
                    "maintainable",
                    "поддерживаемый",
                    "Clean tests keep the codebase maintainable.",
                ),
            ],
        ),
        (
            "Английский: фразовые глаголы",
            "en",
            "Частые глаголы с предлогами для разговорной речи",
            [
                (
                    "figure out",
                    "разобраться, понять",
                    "Let us figure out why the test failed.",
                ),
                (
                    "give up",
                    "сдаться, бросить",
                    "Do not give up when a task looks hard.",
                ),
                (
                    "look forward to",
                    "ждать с нетерпением",
                    "I look forward to the weekend.",
                ),
            ],
        ),
        (
            "Немецкий: глаголы с предлогами",
            "de",
            "Глаголы с фиксированным управлением и падежами",
            [
                ("warten auf", "ждать (кого-то/что-то)", "Ich warte auf den Bus."),
                (
                    "sich freuen auf",
                    "радоваться предстоящему",
                    "Ich freue mich auf den Urlaub.",
                ),
                ("denken an", "думать о", "Ich denke oft an dich."),
            ],
        ),
        (
            "Немецкий: в городе и транспорте",
            "de",
            "Навигация, вокзалы, покупка билетов и вывески",
            [
                ("der Bahnhof", "вокзал", "Der Zug fährt vom Hauptbahnhof ab."),
                (
                    "die Fahrkarte",
                    "билет на проезд",
                    "Ich muss noch eine Fahrkarte kaufen.",
                ),
                ("umsteigen", "пересаживаться", "In Berlin müssen wir umsteigen."),
            ],
        ),
        (
            "Испанский: еда и рестораны",
            "es",
            "Слова и фразы для заказа блюд и общения в кафе",
            [
                ("la cuenta", "счёт", "La cuenta, por favor."),
                ("el camarero", "официант", "El camarero es muy amable."),
                ("delicioso", "вкусный", "La comida está deliciosa."),
            ],
        ),
        (
            "Испанский: путешествия и отель",
            "es",
            "Бронирование номера, чемодан и ориентирование на месте",
            [
                ("el equipaje", "багаж", "Mi equipaje está en la habitación."),
                ("la reserva", "бронь", "Tengo una reserva a nombre de Ana."),
                ("la playa", "пляж", "Vamos a caminar por la playa."),
            ],
        ),
        (
            "Французский: первые фразы и этикет",
            "fr",
            "Приветствия, благодарности и вежливые обращения",
            [
                (
                    "merci beaucoup",
                    "большое спасибо",
                    "Merci beaucoup pour votre aide.",
                ),
                ("bonjour", "здравствуйте", "Bonjour, comment ça va ?"),
                ("au revoir", "до свидания", "Au revoir et bonne journée."),
            ],
        ),
        (
            "Французский: повседневные глаголы",
            "fr",
            "Базовые действия для построения простых предложений",
            [
                ("comprendre", "понимать", "Je comprends un peu le français."),
                ("apprendre", "учить, изучать", "J'aime apprendre de nouveaux mots."),
                ("chercher", "искать", "Je cherche la station de métro."),
            ],
        ),
        (
            "Итальянский: путешествия",
            "it",
            "Полезная лексика в аэропорту, поезде и гостинице",
            [
                ("aeroporto", "аэропорт", "Dov'è l'aeroporto?"),
                ("albergo", "отель", "Cerco un albergo vicino al centro."),
                ("biglietto", "билет", "Un biglietto per Roma, per favore."),
            ],
        ),
        (
            "Итальянский: кофе и кухня",
            "it",
            "Напитки, завтрак и базовые вкусы",
            [
                ("colazione", "завтрак", "La colazione è alle otto."),
                (
                    "acqua frizzante",
                    "газированная вода",
                    "Vorrei una bottiglia d'acqua frizzante.",
                ),
                ("il conto", "счёт", "Ci porta il conto, per favore?"),
            ],
        ),
        (
            "Японский: хирагана (гласные)",
            "ja",
            "Первые знаки японской слоговой азбуки",
            [
                ("あ", "а", "あさ (аса) — утро"),
                ("い", "и", "いぬ (ину) — собака"),
                ("う", "у", "うみ (уми) — море"),
            ],
        ),
        (
            "Японский: базовые слова",
            "ja",
            "Приветствия и частые выражения для начинающих",
            [
                ("ありがとう", "спасибо", "Arigatou gozaimasu."),
                ("すみません", "извините", "Sumimasen, eki wa doko desu ka?"),
                ("みず", "вода", "Mizu o kudasai."),
            ],
        ),
        (
            "Китайский: уровень HSK 1",
            "zh",
            "Основные иероглифы и приветствия с пиньинем",
            [
                ("你好", "привет", "Nǐ hǎo"),
                ("谢谢", "спасибо", "Xièxiè"),
                ("再见", "до свидания", "Zàijiàn"),
            ],
        ),
        (
            "Корейский: базовые слова",
            "ko",
            "Вежливые формы приветствия и согласия",
            [
                ("안녕하세요", "здравствуйте", "Annyeonghaseyo"),
                ("감사합니다", "спасибо", "Gamsahamnida"),
                ("네", "да", "Ne, arasseoyo."),
            ],
        ),
    ]

    for title, lang, desc, cards in decks_data:
        new_deck = Deck(
            title=title,
            language=lang,
            description=desc,
            owner_id=demo_user.id,
        )
        db.add(new_deck)
        db.commit()
        db.refresh(new_deck)

        for word, trans, ex in cards:
            new_card = Card(
                word=word,
                translation=trans,
                example=ex,
                deck_id=new_deck.id,
            )
            db.add(new_card)
        db.commit()

    print("База данных успешно заполнена! Логин: demo@example.com, Пароль: password123")
    db.close()


if __name__ == "__main__":
    seed_database()
