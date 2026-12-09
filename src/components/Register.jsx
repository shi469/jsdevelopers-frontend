import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageToast from "../pages/PageToast";
function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await register(form);
      // If backend auto-logs-in (returns token), go straight Home.
      // If it only returns a success message, send them to login instead.
      if (data?.token) {
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err) {
      console.error("Register error:", err);
      const msg =
        err.response?.data?.message ||
        "Registration failed. Please check your details.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageToast
        icon="📝"
        title="Create your account"
        message="Register to explore plot details."
      />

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
            Register
          </h2>

          {error && (
            <p style={{ color: "#f87171", fontSize: 14, marginBottom: 16 }}>
              {error}
            </p>
          )}

          <label style={labelStyle}>Full Name</label>
          <input
            name="fullName"
            required
            value={form.fullName}
            onChange={handleChange}
            style={inputStyle}
            placeholder="John Doe"
          />

          <label style={labelStyle}>Email</label>
          <input
            type="email"
            name="email"
            required
            value={form.email}
            onChange={handleChange}
            style={inputStyle}
            placeholder="you@example.com"
          />

          <label style={labelStyle}>Phone</label>
          <input
            name="phone"
            required
            value={form.phone}
            onChange={handleChange}
            style={inputStyle}
            placeholder="+91 98765 43210"
          />

          <label style={labelStyle}>Password</label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
            style={inputStyle}
            placeholder="••••••••"
          />

          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? "Creating account..." : "Register"}
          </button>

          <p style={{ marginTop: 18, fontSize: 14, color: "#9CA8B4" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#c9a227" }}>
              Login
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

export default Register;