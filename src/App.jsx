import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";
import Library from "./pages/Library";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// layout centrat full-screen sub topbar
function Centered({ children }) {
  return (
    <div
      style={{
        minHeight: "calc(100svh - 56px)", // scade aproximativ înălțimea topbar-ului
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 480 }}>{children}</div>
    </div>
  );
}

function Topbar() {
  const { token, logout } = useAuth();
  return (
    <div
      style={{
        // (opțional) fă-l sticky; comentează dacă nu-l vrei lipit sus
        position: "sticky",
        top: 0,
        zIndex: 10,
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(6px)",

        display: "flex",
        gap: 12,
        alignItems: "center",
        padding: "10px 16px",
        borderBottom: "1px solid #333",
      }}
    >
      <Link to="/app">Library</Link>
      <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
        {!token ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <button onClick={logout}>Logout</button>
        )}
      </div>
    </div>
  );
}

function ProtectedArea() {
  return (
    <PrivateRoute>
      <div style={{ maxWidth: 1100, margin: "24px auto", padding: "0 16px" }}>
        <Library />
      </div>
    </PrivateRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Topbar />
        <Routes>
          <Route
            path="/login"
            element={
              <Centered>
                <LoginPage />
              </Centered>
            }
          />
          <Route
            path="/register"
            element={
              <Centered>
                <RegisterPage />
              </Centered>
            }
          />
          <Route path="/app" element={<ProtectedArea />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
