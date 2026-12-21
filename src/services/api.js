const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "https://everrealm-api.onrender.com").replace(/\/$/, "");

export async function apiRequest(path, { accessToken, ...options } = {}) {
  const headers = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };
  if (accessToken) headers.Authorization = "Bearer " + accessToken;

  let response;
  try {
    response = await fetch(API_BASE_URL + path, { ...options, headers });
  } catch {
    throw new Error("Everrealm's cloud API could not be reached. Check your connection and try again.");
  }

  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    const message = detail.detail || "Cloud API request failed (" + response.status + ")";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function checkApiHealth() {
  const data = await apiRequest("/health");
  if (data.status !== "ok") throw new Error("API returned an unexpected health response");
  return data;
}

export async function verifyApiSession(accessToken) {
  if (!accessToken) throw new Error("A signed-in session is required.");
  return apiRequest("/v1/me", { accessToken });
}
