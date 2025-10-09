import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  async function login(username, password) {
    const res = await fetch(
      (import.meta.env.VITE_API_URL ?? "http://localhost:8080/api") + "/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      }
    );
    if (!res.ok) throw new Error((await res.text()) || "Login failed");
    const data = await res.json(); // aștept { token: "..." }
    setToken(data.token);
  }

  // NEW: register
  async function register({ username, email, password }) {
    const res = await fetch(
      (import.meta.env.VITE_API_URL ?? "http://localhost:8080/api") + "/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      }
    );
    if (!res.ok) throw new Error((await res.text()) || "Register failed");
    const data = await res.json();

    if (data.token) setToken(data.token);
    return data; 
  }

  function logout() {
    setToken(null);
  }

  const value = useMemo(() => ({ token, setToken, login, register, logout }), [token]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider />");
  return ctx;
}