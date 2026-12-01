// js/auth.js

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const errorBlock = document.getElementById('auth-error');

function showError(message) {
    errorBlock.textContent = message;
    errorBlock.hidden = false;
}

// --- Логика входа ---
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBlock.hidden = true;

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const data = await apiFetch('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            // Сохраняем токен в браузере
            localStorage.setItem('token', data.access_token);

            // Перекидываем на страницу аккаунта
            window.location.href = 'account.html';
        } catch (error) {
            showError(error.message);
        }
    });
}

// --- Логика регистрации ---
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBlock.hidden = true;

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            await apiFetch('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password })
            });

            // Если успешно, отправляем на вход
            alert('Аккаунт создан! Теперь войдите.');
            window.location.href = 'login.html';
        } catch (error) {
            showError(error.message);
        }
    });
}