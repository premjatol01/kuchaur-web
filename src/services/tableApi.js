import { getApiUrl } from "@/utils/apiUrl";

const TOKEN_KEY = "kuchaur_diner_token";

// Private browsing can block storage. Then the proof lasts until the page is closed.
let memoryToken = null;

/** The OTP proof for this phone: { token, number }, or null once it is missing or expired. */
export function readDinerToken() {
  if (typeof window === "undefined") return null;
  try {
    const token = memoryToken || JSON.parse(localStorage.getItem(TOKEN_KEY) || "null")?.token;
    if (!token) return null;
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp, mobile } = JSON.parse(atob(part));
    if (!exp || exp * 1000 < Date.now() + 30000) {
      saveDinerToken(null);
      return null;
    }
    return { token, number: String(mobile) };
  } catch {
    return null;
  }
}

export function saveDinerToken(token) {
  memoryToken = token || null;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, JSON.stringify({ token }));
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Kept in memory only
  }
}

/** Calls the API with this phone's OTP proof. Always resolves to { ok, status, json }. */
export async function tableApi(path, { method = "GET", body } = {}) {
  const diner = readDinerToken();
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (diner) headers["X-Diner-Token"] = diner.token;
  try {
    const res = await fetch(`${getApiUrl()}${path}`, {
      method,
      headers,
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => null);
    return { ok: Boolean(res.ok && json?.success), status: res.status, json };
  } catch (err) {
    console.warn("Request failed:", path, err?.message);
    return { ok: false, status: 0, json: null };
  }
}
