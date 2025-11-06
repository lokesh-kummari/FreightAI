// frontend/lib/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

async function http<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: {
      "Authorization: `Bearer ${token}": opts.headers && "Authorization" in opts.headers ? (opts.headers as any)["Authorization"] : undefined,
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(msg || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function apiSignup(email: string, password: string) {
  return http<{ access_token: string; userId: string; email: string }>(
    "/auth/signup",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );
}

export function apiLogin(email: string, password: string) {
  return http<{ access_token: string; userId: string; email: string }>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );
}

export function apiMe(token: string) {
  return http<{ id: string; email: string; userId: string }>("/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
