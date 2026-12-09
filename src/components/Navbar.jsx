import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import flag from "../assets/js flag.jpeg";

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, user, logout } = useAuth();

  const isAdmin = user?.role === "ADMIN" || localStorage.getItem("role") === "ADMIN";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <>
      <header className={`jsdev-header${scrolled ? " scrolled" : ""}`}>
        <div className="jsdev-brand" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
          <img src={flag} alt="JS Developers Logo" className="jsdev-flag" />
          <h1 className="jsdev-logo">
            <span className="bracket">{"{"}</span>
            JS Developers
            <span className="bracket">{"}"}</span>
          </h1>
        </div>

        <div className="jsdev-nav">
          <button
            className={`jsdev-link ${location.pathname === "/" ? "active" : ""}`}
            onClick={() => navigate("/")}
          >
            Home
          </button>
          <button
            className={`jsdev-link ${location.pathname === "/explore" ? "active" : ""}`}
            onClick={() => navigate("/explore")}
          >
            Explore
          </button>
          <button
            className={`jsdev-link ${location.pathname === "/gallery" ? "active" : ""}`}
            onClick={() => navigate("/gallery")}
          >
            Gallery
          </button>
          <button
            className={`jsdev-link ${location.pathname === "/contact" ? "active" : ""}`}
            onClick={() => navigate("/contact")}
          >
            Contact Us
          </button>

          {/* Admin Navigation Button */}
          {isAdmin ? (
            <button
              className="jsdev-cta"
              style={{
                background: "#F7DF1E",
                color: "#0b0e16",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 0 10px rgba(247, 223, 30, 0.4)",
              }}
              onClick={() => navigate("/admin/dashboard")}
            >
              <span>🛡️</span> Admin Dashboard
            </button>
          ) : (
            <button
              className="jsdev-link"
              style={{
                color: "#F7DF1E",
                opacity: 0.9,
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
              onClick={() => navigate("/admin/login")}
              title="Admin & Employee Portal"
            >
              🔒 Admin
            </button>
          )}

          {isLoggedIn ? (
            <>
              <span
                className="jsdev-link"
                style={{ cursor: "default", opacity: 0.8, fontSize: "0.85rem" }}
              >
                Hi, {user?.fullName?.split(" ")[0] || "User"}
              </span>
              <button
                className="jsdev-link"
                style={{ color: "#f87171" }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button className="jsdev-link" onClick={() => navigate("/login")}>
                Login
              </button>
              <button className="jsdev-cta" onClick={() => navigate("/register")}>
                Register
              </button>
            </>
          )}
        </div>
      </header>
    </>
  );
}

export default Navbar;