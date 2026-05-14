const API_URL = import.meta.env.VITE_API_URL || "https://localhost:7000/api";

async function parseResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function request(path, options = {}) {
  const { method = "GET", payload, accessToken } = options;

  const headers = {
    "Content-Type": "application/json"
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: payload ? JSON.stringify(payload) : undefined
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    const error = new Error(
      data?.message ||
        data?.title ||
        "Une erreur est survenue. Veuillez réessayer."
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export function registerUser(payload) {
  return request("/auth/register", {
    method: "POST",
    payload
  });
}

export function loginUser(payload) {
  return request("/auth/login", {
    method: "POST",
    payload
  });
}

export function refreshTokenRequest() {
  return request("/auth/refresh-token", {
    method: "POST"
  });
}

export function logoutUser() {
  return request("/auth/logout", {
    method: "POST"
  });
}

export function getCurrentUser(accessToken) {
  return request("/auth/me", {
    method: "GET",
    accessToken
  });
}