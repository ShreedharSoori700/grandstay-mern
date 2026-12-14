const API_URL = import.meta.env.VITE_API_URL || "/api";

export async function api(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = localStorage.getItem("hotelToken");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("hotelUser") || "null");
  } catch {
    localStorage.removeItem("hotelUser");
    return null;
  }
}

export function saveSession({ token, user }) {
  localStorage.setItem("hotelToken", token);
  localStorage.setItem("hotelUser", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("hotelToken");
  localStorage.removeItem("hotelUser");
}
