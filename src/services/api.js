const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "https://everrealm-api.onrender.com").replace(/\/$/, "");

export async function checkApiHealth() {
  const response = await fetch(API_BASE_URL + "/health", { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("API health check failed (" + response.status + ")");
  const data = await response.json();
  if (data.status !== "ok") throw new Error("API returned an unexpected health response");
  return data;
}

export async function verifyApiSession(accessToken) {
  if (!accessToken) throw new Error("A signed-in session is required.");
  const response = await fetch(API_BASE_URL + "/v1/me", {
    headers: { Accept: "application/json", Authorization: "Bearer " + accessToken },
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || "API identity check failed (" + response.status + ")");
  }
  return response.json();
}
