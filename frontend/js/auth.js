// js/auth.js

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const errorBlock = document.getElementById("auth-error");

function showError(message) {
  errorBlock.textContent = message;
  errorBlock.hidden = false;
}

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBlock.hidden = true;

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem("token", data.access_token);
      window.location.href = "account.html";
    } catch (error) {
      showError(error.message);
    } finally {
      submitBtn.disabled = false;
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBlock.hidden = true;

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const submitBtn = registerForm.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      alert("Аккаунт создан! Теперь войдите.");
      window.location.href = "login.html";
    } catch (error) {
      showError(error.message);
    } finally {
      submitBtn.disabled = false;
    }
  });
}
