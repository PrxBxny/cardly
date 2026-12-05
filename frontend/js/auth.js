const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const errorBlock = document.getElementById("auth-error");
const successBlock = document.getElementById("auth-success");

function showError(message) {
  errorBlock.textContent = message;
  errorBlock.hidden = false;
}

function setFieldError(field, errorEl, message) {
  if (field) field.setAttribute("aria-invalid", "true");
  if (errorEl) errorEl.textContent = message;
}

function clearFieldError(field, errorEl) {
  if (field) field.removeAttribute("aria-invalid");
  if (errorEl) errorEl.textContent = "";
}

function bindClear(field, errorEl) {
  if (!field) return;
  field.addEventListener("input", () => clearFieldError(field, errorEl));
}

function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

if (successBlock && new URLSearchParams(window.location.search).get("registered") === "1") {
  successBlock.textContent = "Аккаунт создан! Теперь войдите.";
  successBlock.hidden = false;
}

if (loginForm) {
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");

  bindClear(emailInput, emailError);
  bindClear(passwordInput, passwordError);

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBlock.hidden = true;
    if (successBlock) successBlock.hidden = true;

    clearFieldError(emailInput, emailError);
    clearFieldError(passwordInput, passwordError);

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    let firstInvalid = null;
    if (!email) {
      setFieldError(emailInput, emailError, "Введите электронную почту.");
      firstInvalid = firstInvalid || emailInput;
    } else if (!looksLikeEmail(email)) {
      setFieldError(emailInput, emailError, "Некорректный формат электронной почты.");
      firstInvalid = firstInvalid || emailInput;
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, "Введите пароль.");
      firstInvalid = firstInvalid || passwordInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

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
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");

  bindClear(nameInput, nameError);
  bindClear(emailInput, emailError);
  bindClear(passwordInput, passwordError);

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBlock.hidden = true;

    clearFieldError(nameInput, nameError);
    clearFieldError(emailInput, emailError);
    clearFieldError(passwordInput, passwordError);

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    let firstInvalid = null;
    if (!name) {
      setFieldError(nameInput, nameError, "Введите имя.");
      firstInvalid = firstInvalid || nameInput;
    } else if (name.length < 2) {
      setFieldError(nameInput, nameError, "Имя должно быть не короче 2 символов.");
      firstInvalid = firstInvalid || nameInput;
    }

    if (!email) {
      setFieldError(emailInput, emailError, "Введите электронную почту.");
      firstInvalid = firstInvalid || emailInput;
    } else if (!looksLikeEmail(email)) {
      setFieldError(emailInput, emailError, "Некорректный формат электронной почты.");
      firstInvalid = firstInvalid || emailInput;
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, "Придумайте пароль.");
      firstInvalid = firstInvalid || passwordInput;
    } else if (password.length < 8) {
      setFieldError(passwordInput, passwordError, "Пароль должен быть не короче 8 символов.");
      firstInvalid = firstInvalid || passwordInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const submitBtn = registerForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      window.location.href = "login.html?registered=1";
    } catch (error) {
      showError(error.message);
    } finally {
      submitBtn.disabled = false;
    }
  });
}
