const API = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";

function authHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(res) {
  if (res.ok) {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }
  let msg = `HTTP ${res.status}`;
  try {
    const j = await res.json();
    msg = j.message || j.error || msg;
  } catch {}
  throw new Error(msg);
}

export async function apiGet(path) {
  const res = await fetch(`${API}${path}`, {
    headers: { Accept: "application/json", ...authHeader() },
  });
  return handle(res);
}

export async function apiPost(path, body, asJson = true) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: asJson
      ? { "Content-Type": "application/json", ...authHeader() }
      : { ...authHeader() },
    body: asJson ? JSON.stringify(body) : body,
  });
  return handle(res);
}

export async function apiDelete(path) {
  const res = await fetch(`${API}${path}`, {
    method: "DELETE",
    headers: { ...authHeader() },
  });
  return handle(res);
}
