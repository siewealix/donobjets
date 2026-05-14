const API_URL = import.meta.env.VITE_API_URL || "https://localhost:7000/api";

export async function parseResponse(response) {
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

export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    payload,
    accessToken,
    retry = false
  } = options;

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
    error.retry = retry;

    throw error;
  }

  return data;
}