import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageToast from "../pages/PageToast";
import axios from "axios";
import { API_BASE, resolveMediaUrl } from "../api";
import { useAuth } from "../context/AuthContext";

function Explore() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN" || localStorage.getItem("role") === "ADMIN";

  const cameFromAperture = location.state?.fromAperture;
  const [apertureOpen, setApertureOpen] = useState(false);

  const [plots, setPlots] = useState([]);
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlot, setSelectedPlot] = useState(null);

  // Quick inquiry inside modal
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);

  useEffect(() => {
    if (cameFromAperture) {
      const timer = setTimeout(() => setApertureOpen(true), 80);
      return () => clearTimeout(timer);
    } else {
      setApertureOpen(true);
    }
  }, [cameFromAperture]);

  useEffect(() => {
    async function loadPlots() {
      setLoading(true);
      setError(null);
      try {
        const url =
          status === "ALL"
            ? `${API_BASE}/plots?t=${Date.now()}`
            : `${API_BASE}/plots?status=${status}&t=${Date.now()}`;

        const res = await axios.get(url);
        const list = res.data?.data ?? res.data ?? [];
        setPlots(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Explore API error:", err);
        setError("Could not load plots. Is the backend running on port 8080?");
        setPlots([]);
      } finally {
        setLoading(false);
      }
    }

    loadPlots();
  }, [status]);

  const formatPrice = (price) => {
    if (price == null) return "—";
    return "₹ " + Number(price).toLocaleString("en-IN");
  };

  const handleModalInquiry = async (e) => {
    e.preventDefault();
    if (!selectedPlot) return;
    setSubmittingInquiry(true);
    try {
      await axios.post(`${API_BASE}/inquiries`, {
        name: inquiryName,
        phone: inquiryPhone,
        plotNumber: selectedPlot.plotNumber || `Plot #${selectedPlot.id}`,
        subject: `Inquiry for ${selectedPlot.title}`,
        message: `I would like to book a site visit for Plot ${selectedPlot.plotNumber || selectedPlot.id} - ${selectedPlot.title} (${selectedPlot.location})`,
      });
      setInquirySuccess(true);
      setInquiryName("");
      setInquiryPhone("");
      setTimeout(() => setInquirySuccess(false), 5000);
    } catch (err) {
      alert("Failed to submit inquiry. Please try WhatsApp directly.");
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const offerHighlights = [
    "Plots starting from below ₹2 Lakhs up to ₹3.50 Lakhs",
    "Free commercial registration on premium open plots",
    "Free transport for site visits",
    "Booking amount just ₹49,999",
  ];

  const tabs = [
    { key: "ALL", label: "All" },
    { key: "AVAILABLE", label: "Available" },
    { key: "SOLD", label: "Sold" },
    { key: "UPCOMING", label: "Upcoming" },
  ];

  return (
    <>
      <PageToast
        icon="🔎"
        title="Let's explore more!"
        message="Discover more about our plots, layouts, and properties."
      />

      <style>{`
        .explore-page {
          padding: 60px 6%;
          min-height: 80vh;
          color: #E6EDF3;
        }

        .aperture-reveal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 9999;
          pointer-events: none;
          background: radial-gradient(circle, #14161c 0%, #0b0e16 100%);
          clip-path: circle(150% at 50% 50%);
          transition: clip-path 0.75s cubic-bezier(0.65, 0, 0.35, 1);
        }

        .aperture-reveal-overlay.open {
          clip-path: circle(0% at 50% 50%);
        }

        .explore-tabs {
          display: flex;
          gap: 0.75rem;
          margin: 1.5rem 0 2rem;
          flex-wrap: wrap;
        }

        .explore-tab {
          padding: 0.55rem 1.2rem;
          border: 1px solid rgba(230, 237, 243, 0.25);
          background: transparent;
          color: #E6EDF3;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.95rem;
          transition: all 0.2s ease;
        }

        .explore-tab:hover {
          border-color: #c9a227;
          color: #c9a227;
        }

        .explore-tab.active {
          background: #c9a227;
          border-color: #c9a227;
          color: #0b0e16;
          font-weight: 600;
        }

        .plots-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-top: 1rem;
        }

        .plot-card {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(230, 237, 243, 0.12);
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }

        .plot-card:hover {
          transform: translateY(-4px);
          border-color: #c9a227;
        }

        .plot-image-wrap {
          position: relative;
          height: 180px;
          overflow: hidden;
          background: #1a1d26;
        }

        .plot-image-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .plot-status {
          position: absolute;
          top: 10px;
          right: 10px;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #fff;
        }

        .status-available { background: #16a34a; }
        .status-sold { background: #dc2626; }
        .status-upcoming { background: #2563eb; }

        .plot-info {
          padding: 1rem 1.1rem 1.25rem;
        }

        .plot-info h3 {
          margin: 0 0 0.4rem;
          font-size: 1.05rem;
          color: #E6EDF3;
        }

        .plot-location {
          margin: 0 0 0.35rem;
          font-size: 0.85rem;
          color: rgba(230, 237, 243, 0.65);
        }

        .plot-meta {
          margin: 0 0 0.5rem;
          font-size: 0.8rem;
          color: rgba(230, 237, 243, 0.5);
        }

        .plot-price {
          margin: 0 0 0.85rem;
          font-size: 1.15rem;
          font-weight: 700;
          color: #c9a227;
        }

        .plot-btn {
          width: 100%;
          padding: 0.55rem;
          border: none;
          border-radius: 6px;
          background: #c9a227;
          color: #0b0e16;
          font-weight: 600;
          cursor: pointer;
        }

        .plot-btn:hover {
          filter: brightness(1.1);
        }

        .explore-loading,
        .explore-error,
        .no-plots {
          margin: 2rem 0;
          color: rgba(230, 237, 243, 0.7);
        }

        .explore-error {
          color: #f87171;
        }

        @media (max-width: 768px) {
          .explore-page {
            padding: 40px 4%;
          }

          .plots-grid {
            grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
            gap: 1rem;
          }

          .explore-tabs {
            gap: 0.5rem;
          }

          .explore-tab {
            padding: 0.45rem 0.9rem;
            font-size: 0.85rem;
          }

          .plot-info h3 {
            font-size: 0.95rem;
          }

          .plot-price {
            font-size: 1rem;
          }
        }
      `}</style>

      {cameFromAperture && (
        <div
          className={`aperture-reveal-overlay ${apertureOpen ? "open" : ""}`}
        />
      )}

      <section className="explore-page">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            Explore Our <span className="accent">Properties</span>
          </h2>
          {isAdmin && (
            <button
              onClick={() => navigate("/admin/dashboard")}
              style={{
                padding: "8px 16px",
                background: "#F7DF1E",
                color: "#0b0e16",
                fontWeight: 700,
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: "0.85rem",
              }}
            >
              + Add / Edit Plots in Admin
            </button>
          )}
        </div>

        <section className="home-section offer-section" style={{ marginTop: 20 }}>
          <h2 className="section-title">
            Special <span className="accent">Offer</span>
          </h2>
          <p className="offer-lead">
            Everyone dreams of a home with the best facilities at an affordable
            price. Build that dream with JS Golden Infra Group — premium plots
            with every facility, at prices designed to fit your budget.
          </p>
          <div className="offer-badge">Plots Selling Fast — Book Now!</div>
          <div className="offer-highlights">
            {offerHighlights.map((item, i) => (
              <div className="offer-highlight-item" key={i}>
                {item}
              </div>
            ))}
          </div>
        </section>

        <div className="explore-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`explore-tab ${status === tab.key ? "active" : ""}`}
              onClick={() => setStatus(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading && <p className="explore-loading">Loading plots from database...</p>}
        {error && <p className="explore-error">{error}</p>}

        {!loading && !error && (
          <div className="plots-grid">
            {plots.length === 0 ? (
              <p className="no-plots">No plots found in this category.</p>
            ) : (
              plots.map((plot) => (
                <div
                  className="plot-card"
                  key={plot.id}
                  onClick={() => setSelectedPlot(plot)}
                >
                  <div className="plot-image-wrap">
                    <img
                      src={
                        resolveMediaUrl(plot.imageUrl) ||
                        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&fit=crop"
                      }
                      alt={plot.title}
                      loading="lazy"
                    />
                    <span
                      className={`plot-status status-${(plot.status || "")
                        .toLowerCase()}`}
                    >
                      {plot.status}
                    </span>
                  </div>
                  <div className="plot-info">
                    <h3>{plot.title}</h3>
                    <p className="plot-location">{plot.location}</p>
                    <p className="plot-meta">
                      {plot.areaSqft != null ? `${plot.areaSqft} sq.ft` : ""}
                      {plot.plotNumber ? ` · Plot #${plot.plotNumber}` : ""}
                    </p>
                    <p className="plot-price">{formatPrice(plot.price)}</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="plot-btn"
                        style={{ flex: 1 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPlot(plot);
                        }}
                      >
                        View Details
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          style={{
                            padding: "0.5rem 0.8rem",
                            borderRadius: 6,
                            background: "rgba(247, 223, 30, 0.2)",
                            border: "1px solid #F7DF1E",
                            color: "#F7DF1E",
                            fontWeight: 700,
                            cursor: "pointer",
                            fontSize: "0.85rem",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/admin/properties/${plot.id}/edit`);
                          }}
                          title="Edit in Admin Panel"
                        >
                          ✏️
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Plot Details Modal with Direct SQL Booking / Inquiry */}
      {selectedPlot && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setSelectedPlot(null)}
        >
          <div
            style={{
              background: "#161B22",
              border: "1px solid rgba(247, 223, 30, 0.3)",
              borderRadius: "16px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
              color: "#E6EDF3",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPlot(null)}
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                background: "rgba(0,0,0,0.6)",
                border: "none",
                color: "#fff",
                fontSize: "22px",
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                cursor: "pointer",
                zIndex: 10,
              }}
            >
              &times;
            </button>

            <div style={{ height: "240px", background: "#0b0e16", overflow: "hidden" }}>
              <img
                src={
                  resolveMediaUrl(selectedPlot.imageUrl) ||
                  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&fit=crop"
                }
                alt={selectedPlot.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div style={{ padding: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div>
                  <h3 style={{ margin: "0 0 6px", color: "#F7DF1E", fontSize: "1.4rem" }}>
                    {selectedPlot.title}
                  </h3>
                  <p style={{ margin: 0, color: "#C4CDD8", fontSize: "0.9rem" }}>
                    📍 {selectedPlot.location} {selectedPlot.plotNumber ? `· Plot #${selectedPlot.plotNumber}` : ""}
                  </p>
                </div>
                <span
                  className={`plot-status status-${(selectedPlot.status || "").toLowerCase()}`}
                  style={{ position: "static" }}
                >
                  {selectedPlot.status}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                  background: "rgba(255, 255, 255, 0.04)",
                  padding: "14px",
                  borderRadius: "10px",
                  margin: "18px 0",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#7D8590", display: "block" }}>Total Price</span>
                  <span style={{ fontSize: "1.3rem", fontWeight: 800, color: "#F7DF1E" }}>{formatPrice(selectedPlot.price)}</span>
                </div>
                <div>
                  <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#7D8590", display: "block" }}>Plot Area</span>
                  <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                    {selectedPlot.areaSqft != null ? `${selectedPlot.areaSqft} sq.ft` : "Contact Us"}
                  </span>
                </div>
              </div>

              {selectedPlot.description && (
                <p style={{ fontSize: "0.9rem", color: "#C4CDD8", lineHeight: 1.6, margin: "0 0 20px" }}>
                  {selectedPlot.description}
                </p>
              )}

              {/* Quick Inquiry Form directly to SQL */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(247, 223, 30, 0.2)", borderRadius: 10, padding: 14, marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#F7DF1E", marginBottom: 8 }}>
                  Book a Site Visit for this Plot (Saved to Database)
                </div>
                {inquirySuccess ? (
                  <div style={{ color: "#4ade80", fontSize: 13, fontWeight: 600 }}>
                    ✓ Thank you! Your visit request is saved in our system. We will call you soon.
                  </div>
                ) : (
                  <form onSubmit={handleModalInquiry} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      style={{ flex: 1, minWidth: 130, padding: "8px 10px", borderRadius: 6, background: "#0b0e16", border: "1px solid #444", color: "#fff", fontSize: 13 }}
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      style={{ flex: 1, minWidth: 130, padding: "8px 10px", borderRadius: 6, background: "#0b0e16", border: "1px solid #444", color: "#fff", fontSize: 13 }}
                    />
                    <button
                      type="submit"
                      disabled={submittingInquiry}
                      style={{ padding: "8px 14px", background: "#F7DF1E", color: "#0b0e16", fontWeight: 700, borderRadius: 6, border: "none", cursor: "pointer", fontSize: 13 }}
                    >
                      {submittingInquiry ? "Saving..." : "Request Visit"}
                    </button>
                  </form>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <a
                  href={`https://wa.me/917986720773?text=${encodeURIComponent(
                    `Hello JS Golden Infra Group, I am interested in Plot ${selectedPlot.plotNumber || ""}: ${selectedPlot.title}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "#25D366",
                    color: "#fff",
                    fontWeight: 700,
                    borderRadius: "8px",
                    textAlign: "center",
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  WhatsApp Us
                </a>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlot(null);
                      navigate(`/admin/properties/${selectedPlot.id}/edit`);
                    }}
                    style={{
                      padding: "12px 18px",
                      background: "#F7DF1E",
                      border: "none",
                      color: "#0b0e16",
                      fontWeight: 700,
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    Edit Plot
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedPlot(null)}
                  style={{
                    padding: "12px 18px",
                    background: "transparent",
                    border: "1px solid #444",
                    color: "#C4CDD8",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Explore;
