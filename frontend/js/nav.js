function updateNavigation() {
  const navList = document.querySelector(".site-nav ul");
  if (!navList) return;

  // Удаляем динамические пункты, если функция вызывается повторно (например, из pageshow)
  navList.querySelectorAll(".nav-dynamic").forEach((item) => item.remove());

  // Удаляем статичную ссылку на аккаунт из HTML
  const staticAccount = Array.from(navList.querySelectorAll("a")).find((a) =>
    a.getAttribute("href")?.includes("account.html")
  );
  if (staticAccount) {
    staticAccount.parentElement.remove();
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const token = localStorage.getItem("token");

  if (token) {
    const liAccount = document.createElement("li");
    liAccount.className = "nav-dynamic";
    const aAccount = document.createElement("a");
    aAccount.href = "account.html";
    aAccount.textContent = "Аккаунт";
    if (currentPage === "account.html") {
      aAccount.setAttribute("aria-current", "page");
    }
    liAccount.appendChild(aAccount);

    const liLogout = document.createElement("li");
    liLogout.className = "nav-dynamic";
    const aLogout = document.createElement("a");
    aLogout.href = "#";
    aLogout.id = "nav-logout";
    aLogout.className = "nav-logout";
    aLogout.textContent = "Выйти";
    aLogout.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
    liLogout.appendChild(aLogout);

    navList.append(liAccount, liLogout);
  } else {
    const liLogin = document.createElement("li");
    liLogin.className = "nav-dynamic";
    const aLogin = document.createElement("a");
    aLogin.href = "login.html";
    aLogin.textContent = "Войти";
    if (currentPage === "login.html") {
      aLogin.setAttribute("aria-current", "page");
    }
    liLogin.appendChild(aLogin);

    navList.appendChild(liLogin);
  }
}

document.addEventListener("DOMContentLoaded", updateNavigation);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    updateNavigation();
  }
});
