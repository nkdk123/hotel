const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export const tokens = {
  get access() {
    return localStorage.getItem("access");
  },
  get refresh() {
    return localStorage.getItem("refresh");
  },
  set({ access, refresh }) {
    if (access) localStorage.setItem("access", access);
    if (refresh) localStorage.setItem("refresh", refresh);
  },
  clear() {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
  },
};

async function refreshAccess() {
  if (!tokens.refresh) return false;
  const res = await fetch(`${API}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: tokens.refresh }),
  });
  if (!res.ok) {
    tokens.clear();
    return false;
  }
  tokens.set(await res.json());
  return true;
}

export async function api(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const doFetch = () =>
    fetch(`${API}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(auth && tokens.access ? { Authorization: `Bearer ${tokens.access}` } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  let res = await doFetch();

  // access ტოკენი ვადაგასულია? სცადე განახლება და გაიმეორე
  if (res.status === 401 && auth && (await refreshAccess())) {
    res = await doFetch();
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error("Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// DRF-ის შეცდომებს ადამიანისთვის გასაგებ ტექსტად აქცევს
export function errorMessages(err) {
  const data = err?.data;
  if (!data) return ["Cannot reach the server."];
  if (data.detail) return [data.detail];
  return Object.entries(data).flatMap(([field, msgs]) => (Array.isArray(msgs) ? msgs : [String(msgs)]).map((m) => `${field}: ${m}`));
}
