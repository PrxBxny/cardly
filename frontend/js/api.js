// js/api.js
const API_URL = ""; // Пустая строка, чтобы запросы шли на тот же домен, где открыт сайт

async function parseResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    ...options.headers,
  };

  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Не удалось связаться с сервером. Проверьте подключение или работу бэкенда.");
  }

  // Если токен просрочен или неверен (401), выкидываем на страницу входа
  if (response.status === 401 && !endpoint.includes("/auth/")) {
    localStorage.removeItem("token");
    window.location.href = "login.html";
    throw new Error("Неавторизован");
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    let errorMessage = `Ошибка запроса (${response.status})`;

    if (data && typeof data === "object" && data.detail) {
      if (typeof data.detail === "string") {
        errorMessage = data.detail;
      } else if (Array.isArray(data.detail)) {
        errorMessage = data.detail.map((err) => err.msg).join(". ");
      }
    } else if (typeof data === "string" && data.trim()) {
      errorMessage = `Ошибка сервера (${response.status})`;
    }

    throw new Error(errorMessage);
  }

  return data;
}
