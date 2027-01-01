import { getApiUrl } from "@/utils/apiUrl";

const TOKEN_KEY = "kuchaur_diner_token";

/** The OTP proof for this phone: { token, number }, or null once it is missing or expired. */
export function readDinerToken() {
  if (typeof window === "undefined") return null;
  try {
    const saved = JSON.parse(localStorage.getItem(TOKEN_KEY) || "null");
    if (!saved?.token) return null;
    const part = saved.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp, mobile } = JSON.parse(atob(part));
    if (!exp || exp * 1000 < Date.now() + 30000) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return { token: saved.token, number: String(mobile) };
  } catch {
    return null;
  }
}

export function saveDinerToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, JSON.stringify({ token }));
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Private browsing can block storage. The guest will be asked for a code again.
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
