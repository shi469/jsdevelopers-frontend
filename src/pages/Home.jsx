import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/js infra1.jpeg";
import businessImage from "../assets/js infra.jpeg";
import TopMarquee from "../components/TopMarquee";
import PageToast from "../pages/PageToast";
import jsoffc from "../components/jsoffc.jpeg";
import jsoffce1 from "../components/jsoffc1.jpeg";
import { API_BASE, resolveMediaUrl } from "../api";

// Fallback if API is down or empty
const FALLBACK_FOUNDERS = [
  {
    img: jsoffc,
    name: "Mr.Govardhan Patil",
    role: "Co-Founder & Director",
    bio: "Driving quality infrastructure and customer trust, he ensures every project reflects excellence and reliability.",

  },
  {
    img: jsoffce1,
    name: "Mr.Shyam",
    role: "Founder & CEO",
    bio:"With a vision to redefine real estate transparency, he leads JS Golden Infra Group with integrity and innovation."
  },
];

const FALLBACK_ABOUT =
  "JS Golden Infra Group is a newly established real estate and infrastructure development company built on a simple promise — transparency, quality, and trust from day one. As a fresh venture, we bring modern planning, innovative designs, and a customer-first mindset to every project we undertake. From open plots and gated layouts to commercial spaces, our goal is to create developments that stand the test of time. Backed by a passionate team and a clear vision for growth, we are committed to delivering 100% clear-titled, legally verified properties that our customers can invest in with complete confidence.";

function Home() {
  const [founders, setFounders] = useState(FALLBACK_FOUNDERS);
  const [aboutText, setAboutText] = useState(FALLBACK_ABOUT);
  const [businessInfo, setBusinessInfo] = useState({
    companyName: "JS Golden Infra Pvt. Ltd.",
    primaryPhone: "+91 7986720773",
    email: "jsgoldeninfra@gmail.com",
    address: "Pitlam Road, Kangti, Sangareddy, Telangana - 502287",
    footerText: "© 2026 JS Golden Infra Pvt. Ltd. All rights reserved. | Building Dreams, Creating Homes.",
  });
  const [loading, setLoading] = useState(true);

  const [gateClosing, setGateClosing] = useState(false);
  const [exploreGateClosing, setExploreGateClosing] = useState(false);
  const navigate = useNavigate();

  // ========== LOAD DYNAMIC CONTENT FROM SQL BACKEND ==========
  useEffect(() => {
    async function loadHome() {
      try {
        const res = await fetch(`${API_BASE}/home?t=${Date.now()}`);
        const json = await res.json();

        if (json.success && json.data) {
          // Map founders from API (stored in SQL)
          if (json.data.founders && json.data.founders.length > 0) {
            setFounders(
              json.data.founders.map((f) => ({
                img: resolveMediaUrl(f.photoUrl) || jsoffc,
                name: f.name,
                role: f.designation,
                bio: f.bio,
              }))
            );
          }

          // About Us and Company Info from SQL businessInfo
          if (json.data.businessInfo) {
            const b = json.data.businessInfo;
            if (b.aboutBusiness) setAboutText(b.aboutBusiness);
            setBusinessInfo((prev) => ({
              ...prev,
              companyName: b.companyName || prev.companyName,
              primaryPhone: b.primaryPhone || prev.primaryPhone,
              email: b.email || prev.email,
              address: b.address || prev.address,
              footerText: b.footerText || prev.footerText,
            }));
          }
        }
      } catch (err) {
        console.error("Home API error, using fallback content:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHome();
  }, []);

  const handleImageClick = () => {
    setGateClosing(true);
    setTimeout(() => {
      navigate("/gallery", { state: { fromGate: true } });
    }, 700);
  };

  const handleExploreClick = () => {
    setExploreGateClosing(true);
    setTimeout(() => {
      navigate("/explore", { state: { fromGateVertical: true } });
    }, 700);
  };

  const features = [
    { title: "Clear & Verified Titles", desc: "Every property backed by legal transparency and proper documentation." },
    { title: "Prime Locations", desc: "Strategically developed layouts with strong connectivity and growth potential." },
    { title: "Quality Infrastructure", desc: "Wide roads, underground drainage, parks, and modern amenities." },
    { title: "Customer-Centric Approach", desc: "End-to-end support from booking to registration." },
    { title: "On-Time Delivery", desc: "A track record of delivering projects as promised." },
  ];

  const offerings = [
    "Open Residential Plots",
    "Gated Community Layouts",
    "Premium Villas & Farmhouses",
    "Commercial Spaces",
    "Infrastructure Development Projects",
  ];

  return (
    <>
      <PageToast
        icon="🏠"
        title="Welcome back to Home!"
        message="Do visit more of our features while you're here."
      />
      <TopMarquee />

      {/* ========== FOUNDERS (from SQL API) ========== */}
      <section className="home-section founders-section founders-top">
        <h2 className="section-title">
          Meet Our <span className="accent">Founders</span>
        </h2>
        <div className="founders-grid">
          {founders.map((f, i) => (
            <div className="founder-card" key={i}>
              <div className="founder-image-wrap">
                <img
                  src={f.img}
                  alt={f.name}
                  onError={(e) => {
                    e.currentTarget.src = jsoffc;
                  }}
                />
              </div>
              <h4>{f.name}</h4>
              <span className="founder-role">{f.role}</span>
              <p>{f.bio}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-hero">
        <img src={logo} alt="JS Golden Infra Group Logo" className="home-hero-logo" />

        <h1>
          Building Dreams, <span className="accent">Creating Communities</span>
        </h1>
        <h3>Your Trusted Partner in Real Estate & Infrastructure Development</h3>
        <p>
          JS Golden Infra Group is a name built on trust, transparency, and timely
          delivery. With a strong foundation in residential and commercial real
          estate development, we transform vacant land into thriving communities
          and empty plots into landmark addresses.
        </p>

        <div className="gallery-cta-image-wrap" onClick={handleImageClick}>
          <img src={businessImage} alt="View our Gallery" />
          <div className="gallery-cta-caption">View Our Gallery →</div>
        </div>
      </section>

      {/* ========== ABOUT US (from SQL API) ========== */}
      <section className="home-section">
        <h2 className="section-title">
          About <span className="accent">Us</span>
        </h2>
        <p style={{ maxWidth: 880, margin: "0 auto", lineHeight: 1.8, fontSize: "1.05rem", color: "#C4CDD8" }}>
          {aboutText}
        </p>
      </section>

      <section className="explore-cta-section">
        <h2 className="section-title">
          Explore Our <span className="accent">Properties</span>
        </h2>
        <div className="explore-cta-image-wrap" onClick={handleExploreClick}>
          <img src={businessImage} alt="Explore our Properties" />
          <div className="explore-cta-caption">Explore Properties ↓</div>
        </div>
      </section>

      <section className="home-section alt">
        <h2 className="section-title">
          Why Choose <span className="accent">Us</span>
        </h2>
        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i}>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2 className="section-title">
          Our <span className="accent">Offerings</span>
        </h2>
        <div className="offerings-list">
          {offerings.map((item, i) => (
            <div className="offering-item" key={i}>
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <p>
          Your dream property is just a step away. Let{" "}
          <span className="accent">JS Golden Infra Group</span> help you invest
          in a future filled with growth, comfort, and community.
        </p>
        <div className="home-cta-buttons">
          <button className="btn-primary" onClick={() => navigate("/explore")}>
            Explore Properties
          </button>
          <button className="btn-secondary" onClick={() => navigate("/contact")}>
            Contact Us
          </button>
        </div>
      </section>

      {/* FOOTER with live dynamic SQL details and Admin Portal link */}
      <footer style={{ background: "#07090e", borderTop: "1px solid rgba(247, 223, 30, 0.2)", padding: "40px 6% 24px", color: "#8B949E", fontSize: 14 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 24, marginBottom: 24 }}>
          <div>
            <h4 style={{ color: "#F7DF1E", margin: "0 0 8px", fontSize: 16 }}>{businessInfo.companyName}</h4>
            <p style={{ margin: "0 0 4px", maxWidth: 360 }}>📍 {businessInfo.address}</p>
            <p style={{ margin: 0 }}>📞 {businessInfo.primaryPhone} · ✉️ {businessInfo.email}</p>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <button onClick={() => navigate("/explore")} style={{ background: "transparent", border: "none", color: "#C4CDD8", cursor: "pointer" }}>Properties</button>
            <button onClick={() => navigate("/gallery")} style={{ background: "transparent", border: "none", color: "#C4CDD8", cursor: "pointer" }}>Gallery</button>
            <button onClick={() => navigate("/contact")} style={{ background: "transparent", border: "none", color: "#C4CDD8", cursor: "pointer" }}>Contact</button>
            <button
              onClick={() => navigate("/admin/dashboard")}
              style={{
                background: "rgba(247, 223, 30, 0.15)",
                border: "1px solid #F7DF1E",
                color: "#F7DF1E",
                padding: "6px 14px",
                borderRadius: 6,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              🔒 Admin Portal
            </button>
          </div>
        </div>
        <div style={{ maxWidth: 1200, margin: "0 auto", textAlign: "center", paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)", fontSize: 12 }}>
          {businessInfo.footerText}
        </div>
      </footer>

      <div className={`gate-overlay ${gateClosing ? "closing" : ""}`}>
        <div className="gate-panel gate-panel-left" />
        <div className="gate-panel gate-panel-right" />
      </div>

      <div className={`gate-overlay-vertical ${exploreGateClosing ? "closing" : ""}`}>
        <div className="gate-panel-vertical gate-panel-top" />
        <div className="gate-panel-vertical gate-panel-bottom" />
      </div>
    </>
  );
}

export default Home;