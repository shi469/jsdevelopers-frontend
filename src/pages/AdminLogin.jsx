import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@realestate.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await login(email, password);
      localStorage.setItem("role", res.user?.role || "ADMIN");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Admin login error:", err);
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Invalid admin email or password.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-login-section" style={{ padding: "60px 6%", minHeight: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div className="admin-login-card" style={{ maxWidth: 440, width: "100%", background: "#161B22", border: "1px solid rgba(247, 223, 30, 0.3)", borderRadius: 16, padding: "32px 28px" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <span style={{ fontSize: 36 }}>🛡️</span>
          <h2 className="section-title" style={{ margin: "8px 0 4px", fontSize: "1.75rem" }}>
            Admin <span className="accent" style={{ color: "#F7DF1E" }}>Portal Login</span>
          </h2>
          <p style={{ color: "#9CA8B4", fontSize: 13, margin: 0 }}>
            Manage plots, gallery, company information, and inquiries
          </p>
        </div>

        {/* Quick Credentials Info Box */}
        <div style={{ background: "rgba(247, 223, 30, 0.08)", border: "1px solid rgba(247, 223, 30, 0.25)", borderRadius: 8, padding: "10px 14px", marginBottom: 18, fontSize: 12, color: "#E6EDF3" }}>
          <div style={{ fontWeight: 700, color: "#F7DF1E", marginBottom: 4 }}>
            🔑 Default Admin Credentials:
          </div>
          <div><strong>Email:</strong> admin@realestate.com</div>
          <div><strong>Password:</strong> admin123</div>
        </div>

        {error && (
          <p style={{ color: "#f87171", background: "rgba(220, 38, 38, 0.15)", border: "1px solid #dc2626", borderRadius: 8, padding: "8px 12px", fontSize: 13, marginBottom: 16 }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
              Admin Email
            </label>
            <input
              type="email"
              placeholder="admin@realestate.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
              Password
            </label>
            <input
              type="password"
              placeholder="admin123"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ width: "100%", padding: 12, borderRadius: 8, border: "none", background: "#F7DF1E", color: "#0b0e16", fontWeight: 700, fontSize: 15, cursor: "pointer", marginTop: 6 }}
          >
            {loading ? "Authenticating..." : "Sign In to Admin Portal"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center", fontSize: 13, color: "#9CA8B4" }}>
          Return to <Link to="/" style={{ color: "#F7DF1E" }}>Main Website</Link> or <Link to="/login" style={{ color: "#F7DF1E" }}>User Login</Link>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;