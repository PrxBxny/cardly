// js/nav.js

function updateNavigation() {
    const navList = document.querySelector(".site-nav ul");
    if (!navList) return;

    // 1. Удаляем динамические кнопки, если они уже есть (чтобы избежать дублей)
    const dynamicItems = navList.querySelectorAll(".nav-dynamic");
    dynamicItems.forEach(item => item.remove());

    // 2. Удаляем статичную ссылку на аккаунт из HTML (если она есть)
    const staticAccount = Array.from(navList.querySelectorAll("a")).find(a => a.href.includes("account.html"));
    if (staticAccount) {
        staticAccount.parentElement.remove();
    }

    const token = localStorage.getItem("token");

    // 3. Создаем элементы
    if (token) {
        // Если вошел
        const liAccount = document.createElement("li");
        liAccount.className = "nav-dynamic";
        liAccount.innerHTML = `<a href="account.html">Аккаунт</a>`;

        const liLogout = document.createElement("li");
        liLogout.className = "nav-dynamic";
        liLogout.innerHTML = `<a href="#" id="nav-logout" style="color: var(--again)">Выйти</a>`;

        navList.appendChild(liAccount);
        navList.appendChild(liLogout);

        // Обработчик кнопки "Выйти"
        document.getElementById("nav-logout").addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("token");
            window.location.href = "index.html";
        });
    } else {
        // Если не вошел
        const liLogin = document.createElement("li");
        liLogin.className = "nav-dynamic";
        liLogin.innerHTML = `<a href="login.html">Войти</a>`;
        navList.appendChild(liLogin);
    }
}

// Запускаем при обычной загрузке страницы
document.addEventListener("DOMContentLoaded", updateNavigation);

// Запускаем, если страница восстановлена из кэша браузера (кнопки Назад/Вперед)
window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
        updateNavigation();
    }
});