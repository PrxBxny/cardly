// js/api.js
const API_URL = ''; // Пустая строка, чтобы запросы шли на тот же домен, где открыт сайт

// Универсальная функция для запросов
async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    // Базовые заголовки
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    // Если токен есть, добавляем его
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // Если токен просрочен или неверен (401), выкидываем на страницу входа
    if (response.status === 401 && !endpoint.includes('/auth/')) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
        throw new Error('Неавторизован');
    }

    const data = await response.json();

    if (!response.ok) {
        let errorMessage = 'Ошибка запроса';

        if (data && data.detail) {
            if (typeof data.detail === 'string') {
                // Обычная ошибка (например, 401 неверный пароль или 409 почта занята)
                errorMessage = data.detail;
            } else if (Array.isArray(data.detail)) {
                // Ошибка валидации 422 (пароль короткий, почта неверная и т.д.)
                // Собираем все сообщения в одну строку
                errorMessage = data.detail.map(err => err.msg).join('. ');
            }
        }

        throw new Error(errorMessage);
    }

    return data;
}