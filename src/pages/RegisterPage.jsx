import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const after = "/app"; // dacă nu primești token la register, poți trimite pe /login

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");

    if (!username.trim() || !email.trim() || !password) {
      setErr("Completează toate câmpurile.");
      return;
    }
    if (password !== confirm) {
      setErr("Parolele nu coincid.");
      return;
    }

    try {
      const data = await register({ username, email, password });
      // dacă backend-ul NU returnează token la register, direcționează la login
      if (!data?.token) nav("/login", { replace: true, state: { from: loc.state?.from ?? after } });
      else nav(after, { replace: true });
    } catch (e) {
      setErr(e.message || "Register failed");
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "80px auto" }}>
      <h1>Register</h1>
      {err && <div style={{ background: "#300", padding: 10, borderRadius: 8, marginBottom: 12 }}>{err}</div>}

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input placeholder="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button>Create account</button>
      </form>

      <div style={{ marginTop: 12 }}>
        Ai deja cont? <Link to="/login">Autentifică-te</Link>
      </div>
    </div>
  );
}