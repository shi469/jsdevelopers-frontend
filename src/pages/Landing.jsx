import { useNavigate } from "react-router-dom";
import logo from "../assets/js infra1.jpeg";

function Landing() {
  const navigate = useNavigate();

  return (
    <section
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "40px 6%",
        background: "#0b0e16",
        color: "#E6EDF3",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <img
        src={logo}
        alt="JS Golden Infra Group"
        style={{
          width: 96,
          height: 96,
          objectFit: "contain",
          borderRadius: 12,
          marginBottom: 24,
        }}
      />

      <h1 style={{ fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 700, margin: "0 0 12px" }}>
        Welcome to <span style={{ color: "#c9a227" }}>JS Golden Infra Group</span>
      </h1>

      <p style={{ color: "#9CA8B4", fontSize: 16, maxWidth: 480, margin: "0 0 32px", lineHeight: 1.6 }}>
        Please log in or create an account to explore our plots, gallery, and more.
      </p>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          onClick={() => navigate("/login")}
          style={{
            padding: "12px 28px",
            borderRadius: 999,
            border: "none",
            background: "#c9a227",
            color: "#0b0e16",
            fontWeight: 700,
            fontSize: 15,
            cursor: "pointer",
          }}
        >
          Login
        </button>
        <button
          onClick={() => navigate("/register")}
          style={{
            padding: "12px 28px",
            borderRadius: 999,
            border: "1px solid rgba(230,237,243,0.3)",
            background: "transparent",
            color: "#E6EDF3",
            fontWeight: 700,
            fontSize: 15,
            cursor: "pointer",
          }}
        >
          Register
        </button>
      </div>
    </section>
  );
}

export default Landing;