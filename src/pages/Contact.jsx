import { useState, useEffect } from "react";
import axios from "axios";
import PageToast from "../pages/PageToast";
import { API_BASE } from "../api";

function WhatsAppIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.876 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12.004 2C6.486 2 2.01 6.477 2.01 11.995c0 2.114.552 4.096 1.514 5.813L2 22l4.316-1.484a9.94 9.94 0 0 0 5.688 1.79h.004c5.518 0 9.994-4.477 9.994-9.995C21.998 6.477 17.522 2 12.004 2zm5.822 15.803c-.906.906-2.086 1.485-3.353 1.66a9.98 9.98 0 0 1-5.006-1.13l-.359-.19-2.564.882.882-2.5-.198-.372a8.02 8.02 0 0 1-1.226-4.158c0-4.416 3.593-8.007 8.014-8.007 2.14 0 4.15.834 5.664 2.348a7.955 7.955 0 0 1 2.348 5.66c0 2.14-.834 4.15-2.202 5.807z"/>
    </svg>
  );
}

function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const [contactData, setContactData] = useState({
    companyName: "JS Golden Infra Pvt. Ltd.",
    primaryPhone: "+91 7986720773",
    email: "jsgoldeninfra@gmail.com",
    address: "Pitlam Road, Kangti, Sangareddy, Telangana - 502287",
    whatsappLink: "https://wa.me/917986720773",
    instagramUrl: "https://www.instagram.com/jsgoldeninfragroup2026?igsh=Yms5MDE3cDE0NzNt",
  });

  // Inquiry Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    plotNumber: "",
    subject: "General Inquiry",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    // Load dynamic contact info from SQL backend
    axios.get(`${API_BASE}/contact`)
      .then((res) => {
        if (res.data?.data) {
          const c = res.data.data;
          setContactData((prev) => ({
            ...prev,
            companyName: c.companyName || prev.companyName,
            primaryPhone: c.primaryPhone || prev.primaryPhone,
            email: c.email || prev.email,
            address: c.address || prev.address,
            whatsappLink: c.whatsappLink || prev.whatsappLink,
            instagramUrl: c.instagramUrl || prev.instagramUrl,
          }));
        }
      })
      .catch((err) => console.log("Using default contact details"));
  }, []);

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(contactData.primaryPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {}
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      await axios.post(`${API_BASE}/inquiries`, formData);
      setSubmitSuccess(true);
      setFormData({
        name: "",
        phone: "",
        email: "",
        plotNumber: "",
        subject: "General Inquiry",
        message: "",
      });
      setTimeout(() => setSubmitSuccess(false), 8000);
    } catch (err) {
      console.error("Inquiry submission error:", err);
      setSubmitError(
        err.response?.data?.message || "Failed to submit inquiry. Please try again or WhatsApp us directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageToast
        icon="📞"
        title="We're here to help"
        message="Reach out to us here for any queries, site visit bookings, or assistance."
      />
      <section
        style={{
          padding: "50px 6%",
          minHeight: "85vh",
          color: "#E6EDF3",
          background: "#0b0e16",
          fontFamily: "'Inter', system-ui, sans-serif",
        }}
      >
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <p
              style={{
                fontSize: 13,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#F7DF1E",
                margin: "0 0 8px",
                fontWeight: 700,
              }}
            >
              Get in touch
            </p>
            <h2
              style={{
                fontSize: "clamp(28px, 4vw, 42px)",
                fontWeight: 800,
                margin: "0 0 12px",
                letterSpacing: "-0.02em",
              }}
            >
              Contact <span style={{ color: "#F7DF1E" }}>JS Developers</span>
            </h2>
            <p style={{ color: "#9CA8B4", fontSize: 16, maxWidth: 560, margin: "0 auto", lineHeight: 1.6 }}>
              Send us an inquiry or schedule a free site visit. Your details are saved directly into our secure system.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 32 }}>
            {/* INQUIRY FORM (Saved to SQL) */}
            <div
              style={{
                background: "#161B22",
                border: "1px solid rgba(247, 223, 30, 0.25)",
                borderRadius: 16,
                padding: "28px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
              }}
            >
              <h3 style={{ margin: "0 0 18px", color: "#F7DF1E", fontSize: "1.3rem" }}>
                Send Us an Inquiry / Book Visit
              </h3>

              {submitSuccess && (
                <div
                  style={{
                    background: "rgba(22, 163, 74, 0.2)",
                    border: "1px solid #16a34a",
                    color: "#4ade80",
                    padding: "12px 16px",
                    borderRadius: 8,
                    marginBottom: 16,
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  ✓ Thank you! Your inquiry has been saved. Our representative will contact you shortly!
                </div>
              )}

              {submitError && (
                <div
                  style={{
                    background: "rgba(220, 38, 38, 0.2)",
                    border: "1px solid #dc2626",
                    color: "#f87171",
                    padding: "12px 16px",
                    borderRadius: 8,
                    marginBottom: 16,
                    fontSize: 14,
                  }}
                >
                  {submitError}
                </div>
              )}

              <form onSubmit={handleInquirySubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. rahul@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                    Interested In / Plot Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Plot GV-01 or Residential Villa Plots"
                    value={formData.plotNumber}
                    onChange={(e) => setFormData({ ...formData, plotNumber: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                    Message or Questions (Optional)
                  </label>
                  <textarea
                    rows="3"
                    placeholder="I want to visit the site this weekend or know about installment plans."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: "12px 20px",
                    background: "#F7DF1E",
                    color: "#0b0e16",
                    fontWeight: 700,
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    marginTop: 6,
                    fontSize: 15,
                  }}
                >
                  {submitting ? "Saving to SQL..." : "Submit Inquiry to SQL Database"}
                </button>
              </form>
            </div>

            {/* DIRECT CONNECT CARDS */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* WhatsApp Card */}
              <a
                href={contactData.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "18px 20px",
                  borderRadius: 14,
                  background: "#161B22",
                  border: "1px solid #22282f",
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "#25D36622",
                    color: "#25D366",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <WhatsAppIcon width={26} height={26} />
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontWeight: 700, fontSize: 15 }}>Chat on WhatsApp</span>
                  <span style={{ display: "block", fontSize: 13, color: "#9CA8B4" }}>{contactData.primaryPhone}</span>
                </span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    copyNumber();
                  }}
                  style={{
                    background: "transparent",
                    border: "1px solid #2b323b",
                    borderRadius: 8,
                    color: "#9CA8B4",
                    fontSize: 12,
                    padding: "6px 10px",
                    cursor: "pointer",
                  }}
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </a>

              {/* Instagram Card */}
              <a
                href={contactData.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "18px 20px",
                  borderRadius: 14,
                  background: "#161B22",
                  border: "1px solid #22282f",
                  textDecoration: "none",
                  color: "inherit",
                }}
              >
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #feda7522, #d6249f22, #285AEB22)",
                    color: "#E1306C",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <InstagramIcon width={24} height={24} />
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontWeight: 700, fontSize: 15 }}>Instagram Official</span>
                  <span style={{ display: "block", fontSize: 13, color: "#9CA8B4" }}>@jsgoldeninfragroup2026</span>
                </span>
                <span style={{ color: "#9CA8B4", fontSize: 18 }}>&rarr;</span>
              </a>

              {/* Company Info Box */}
              <div
                style={{
                  padding: "20px",
                  borderRadius: 14,
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <h4 style={{ margin: "0 0 10px", color: "#F7DF1E", fontSize: 15 }}>🏢 Head Office</h4>
                <p style={{ margin: "0 0 8px", fontSize: 14, color: "#C4CDD8", lineHeight: 1.5 }}>
                  {contactData.companyName}
                </p>
                <p style={{ margin: "0 0 12px", fontSize: 13, color: "#8B949E", lineHeight: 1.5 }}>
                  📍 {contactData.address}
                </p>
                <p style={{ margin: 0, fontSize: 13, color: "#8B949E" }}>
                  ✉️ {contactData.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Contact;