import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageToast from "../pages/PageToast";
function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const authResult = await login(email, password);
      if (authResult?.user?.role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);
      const msg =
        err.response?.data?.message ||
        "Login failed. Check your email and password.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageToast icon="🔐" title="Welcome back" message="Log in to continue." />

      <section
        style={{
          padding: "60px 6%",
          minHeight: "80vh",
          color: "#E6EDF3",
          background: "#0D1117",
          fontFamily: "'Inter', system-ui, sans-serif",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            maxWidth: 380,
            background: "#161B22",
            border: "1px solid #22282f",
            borderRadius: 14,
            padding: "32px 28px",
          }}
        >
          <h2 style={{ margin: "0 0 24px", fontSize: 26, fontWeight: 700 }}>
            Login
          </h2>

          {error && (
            <p style={{ color: "#f87171", fontSize: 14, marginBottom: 16 }}>
              {error}
            </p>
          )}

          <label style={labelStyle}>Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            placeholder="you@example.com"
          />

          <label style={labelStyle}>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            placeholder="••••••••"
          />

          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <p style={{ marginTop: 18, fontSize: 14, color: "#9CA8B4" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "#c9a227" }}>
              Register
            </Link>
          </p>
        </form>
      </section>
    </>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 13,
  color: "#9CA8B4",
  margin: "0 0 6px",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  marginBottom: 18,
  borderRadius: 8,
  border: "1px solid #2b323b",
  background: "#0D1117",
  color: "#E6EDF3",
  fontSize: 14,
  boxSizing: "border-box",
};

const btnStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: 8,
  border: "none",
  background: "#c9a227",
  color: "#0b0e16",
  fontWeight: 700,
  fontSize: 15,
  cursor: "pointer",
};

export default Login;