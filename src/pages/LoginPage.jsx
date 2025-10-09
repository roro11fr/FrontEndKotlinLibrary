import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { login } = useAuth();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from?.pathname || "/app";

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      await login(u, p);
      nav(from, { replace: true });
    } catch (e) {
      setErr(e.message || "Login failed");
    }
  }

 // ...
return (
  <div>
    <h1 style={{ fontSize: 48, marginBottom: 24, textAlign: "center" }}>Login</h1>
    {err && (
      <div style={{ background: "#300", padding: 10, borderRadius: 8, marginBottom: 12, textAlign: "center" }}>
        {err}
      </div>
    )}
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
      <input placeholder="Username" value={u} onChange={(e) => setU(e.target.value)} />
      <input placeholder="Password" type="password" value={p} onChange={(e) => setP(e.target.value)} />
      <button style={{ padding: "10px 16px", borderRadius: 10 }}>Sign in</button>
    </form>
    <div style={{ marginTop: 12, textAlign: "center" }}>
      Nu ai cont? <Link to="/register">Creează unul</Link>
    </div>
  </div>
);
}