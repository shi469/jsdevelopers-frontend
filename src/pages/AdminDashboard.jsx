import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BACKEND_URL, API_BASE, resolveMediaUrl } from "../api";
import { useAuth } from "../context/AuthContext";

function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("plots");
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState({ text: "", type: "" });

  // 1. PLOTS STATE
  const [properties, setProperties] = useState([]);
  const [showAddPlotModal, setShowAddPlotModal] = useState(false);
  const [newPlotForm, setNewPlotForm] = useState({
    title: "",
    location: "",
    price: "",
    areaSqft: "",
    plotNumber: "",
    description: "",
    status: "AVAILABLE",
  });
  const [newPlotFile, setNewPlotFile] = useState(null);
  const [creatingPlot, setCreatingPlot] = useState(false);
  const [uploadingPlotImgId, setUploadingPlotImgId] = useState(null);

  // 2. GALLERY STATE
  const [galleryItems, setGalleryItems] = useState([]);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // 3. COMPANY & ABOUT INFO STATE
  const [contactForm, setContactForm] = useState({
    companyName: "",
    email: "",
    primaryPhone: "",
    whatsappLink: "",
    address: "",
    aboutBusiness: "",
    footerText: "",
  });
  const [savingContact, setSavingContact] = useState(false);

  // 4. FOUNDERS STATE
  const [founders, setFounders] = useState([]);
  const [showFounderModal, setShowFounderModal] = useState(false);
  const [founderForm, setFounderForm] = useState({
    id: null,
    name: "",
    designation: "",
    bio: "",
    photoUrl: "",
    displayOrder: 1,
  });
  const [founderPhotoFile, setFounderPhotoFile] = useState(null);
  const [savingFounder, setSavingFounder] = useState(false);

  // 5. INQUIRIES STATE
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
      return;
    }
    loadAllData();
  }, [token]);

  const showStatus = (text, type = "success") => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage({ text: "", type: "" }), 4000);
  };

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` },
  });

  const loadAllData = () => {
    setLoading(true);
    Promise.allSettled([
      loadProperties(),
      loadGallery(),
      loadContactInfo(),
      loadFounders(),
      loadInquiries(),
    ]).finally(() => setLoading(false));
  };

  // --- PLOTS ---
  const loadProperties = async () => {
    try {
      const res = await axios.get(`${API_BASE}/plots?t=${Date.now()}`);
      const list = res.data?.data || res.data || [];
      setProperties(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error loading plots:", err);
    }
  };

  const handleCreatePlot = async (e) => {
    e.preventDefault();
    setCreatingPlot(true);
    try {
      const payload = {
        title: newPlotForm.title,
        location: newPlotForm.location,
        price: parseFloat(newPlotForm.price) || 0,
        areaSqft: parseFloat(newPlotForm.areaSqft) || 0,
        plotNumber: newPlotForm.plotNumber,
        description: newPlotForm.description,
        status: newPlotForm.status,
      };

      const res = await axios.post(`${API_BASE}/plots`, payload, getAuthHeaders());
      const createdPlot = res.data?.data || res.data;

      if (newPlotFile && createdPlot?.id) {
        const formData = new FormData();
        formData.append("file", newPlotFile);
        await axios.post(`${API_BASE}/plots/${createdPlot.id}/upload`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      showStatus("Plot created successfully!");
      setShowAddPlotModal(false);
      setNewPlotForm({
        title: "",
        location: "",
        price: "",
        areaSqft: "",
        plotNumber: "",
        description: "",
        status: "AVAILABLE",
      });
      setNewPlotFile(null);
      loadProperties();
    } catch (err) {
      console.error("Create plot error:", err);
      showStatus(err.response?.data?.message || "Failed to create plot.", "error");
    } finally {
      setCreatingPlot(false);
    }
  };

  const handleStatusChange = async (plotId, newStatus) => {
    try {
      await axios.patch(
        `${API_BASE}/plots/${plotId}/status`,
        { status: newStatus },
        getAuthHeaders()
      );
      showStatus(`Plot status changed to ${newStatus}!`);
      loadProperties();
    } catch (err) {
      // Fallback to PUT
      try {
        await axios.put(
          `${API_BASE}/plots/${plotId}`,
          { status: newStatus },
          getAuthHeaders()
        );
        showStatus(`Plot status updated to ${newStatus}!`);
        loadProperties();
      } catch (e) {
        console.error(e);
        showStatus("Failed to update plot status.", "error");
      }
    }
  };

  const handleQuickPlotImageUpload = async (plotId, file) => {
    if (!file) return;
    setUploadingPlotImgId(plotId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      await axios.post(`${API_BASE}/plots/${plotId}/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      showStatus("Plot photo updated successfully!");
      loadProperties();
    } catch (err) {
      console.error("Photo upload error:", err);
      showStatus("Failed to upload plot photo.", "error");
    } finally {
      setUploadingPlotImgId(null);
    }
  };

  const handleDeleteProperty = async (id) => {
    if (!window.confirm("Delete this plot permanently from SQL database?")) return;
    try {
      await axios.delete(`${API_BASE}/plots/${id}`, getAuthHeaders());
      showStatus("Plot deleted successfully!");
      loadProperties();
    } catch (err) {
      console.error(err);
      showStatus("Failed to delete plot.", "error");
    }
  };

  // --- GALLERY ---
  const loadGallery = async () => {
    try {
      const res = await axios.get(`${API_BASE}/gallery?t=${Date.now()}`);
      const items = res.data?.data || res.data || [];
      setGalleryItems(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error("Error loading gallery:", err);
    }
  };

  const handleUploadGallery = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      alert("Please select an image or video file.");
      return;
    }
    setUploadingGallery(true);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("title", uploadTitle);
      formData.append("description", uploadDesc);

      await axios.post(`${API_BASE}/gallery/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      showStatus("Media uploaded to gallery successfully!");
      setUploadTitle("");
      setUploadDesc("");
      setUploadFile(null);
      const input = document.getElementById("galleryFileInput");
      if (input) input.value = "";
      loadGallery();
    } catch (err) {
      console.error("Gallery upload error:", err);
      showStatus(err.response?.data?.message || "Failed to upload media.", "error");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleDeleteGalleryItem = async (id) => {
    if (!window.confirm("Delete this item from gallery permanently?")) return;
    try {
      await axios.delete(`${API_BASE}/gallery/${id}`, getAuthHeaders());
      showStatus("Gallery item deleted successfully!");
      loadGallery();
    } catch (err) {
      console.error(err);
      showStatus("Failed to delete gallery item.", "error");
    }
  };

  // --- COMPANY & ABOUT INFO ---
  const loadContactInfo = async () => {
    try {
      const res = await axios.get(`${API_BASE}/contact?t=${Date.now()}`);
      if (res.data?.data) {
        const c = res.data.data;
        setContactForm({
          companyName: c.companyName || "",
          email: c.email || "",
          primaryPhone: c.primaryPhone || "",
          whatsappLink: c.whatsappLink || "",
          address: c.address || "",
          aboutBusiness: c.aboutBusiness || "",
          footerText: c.footerText || "",
        });
      }
    } catch (err) {
      console.error("Error loading contact info:", err);
    }
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setSavingContact(true);
    try {
      await axios.put(`${API_BASE}/contact`, contactForm, getAuthHeaders());
      showStatus("Company info & About Us updated! Reflected on the main page.");
    } catch (err) {
      console.error("Save contact error:", err);
      showStatus("Failed to update company info. Make sure you are logged in.", "error");
    } finally {
      setSavingContact(false);
    }
  };

  // --- FOUNDERS ---
  const loadFounders = async () => {
    try {
      const res = await axios.get(`${API_BASE}/home/founders?t=${Date.now()}`);
      const list = res.data?.data || res.data || [];
      setFounders(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error loading founders:", err);
    }
  };

  const handleSaveFounder = async (e) => {
    e.preventDefault();
    setSavingFounder(true);
    try {
      let savedFounder;
      if (founderForm.id) {
        // Edit existing
        const res = await axios.put(
          `${API_BASE}/home/founders/${founderForm.id}`,
          founderForm,
          getAuthHeaders()
        );
        savedFounder = res.data?.data || res.data;
      } else {
        // Create new
        const res = await axios.post(
          `${API_BASE}/home/founders`,
          founderForm,
          getAuthHeaders()
        );
        savedFounder = res.data?.data || res.data;
      }

      if (founderPhotoFile && savedFounder?.id) {
        const fileData = new FormData();
        fileData.append("file", founderPhotoFile);
        await axios.post(
          `${API_BASE}/home/founders/${savedFounder.id}/photo`,
          fileData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      showStatus("Founder details saved! Reflected on the Home page.");
      setShowFounderModal(false);
      setFounderPhotoFile(null);
      setFounderForm({
        id: null,
        name: "",
        designation: "",
        bio: "",
        photoUrl: "",
        displayOrder: 1,
      });
      loadFounders();
    } catch (err) {
      console.error("Save founder error:", err);
      showStatus("Failed to save founder details.", "error");
    } finally {
      setSavingFounder(false);
    }
  };

  const handleDeleteFounder = async (id) => {
    if (!window.confirm("Remove this founder from leadership?")) return;
    try {
      await axios.delete(`${API_BASE}/home/founders/${id}`, getAuthHeaders());
      showStatus("Founder deleted successfully!");
      loadFounders();
    } catch (err) {
      console.error(err);
      showStatus("Failed to delete founder.", "error");
    }
  };

  // --- INQUIRIES ---
  const loadInquiries = async () => {
    try {
      const res = await axios.get(`${API_BASE}/inquiries?t=${Date.now()}`, getAuthHeaders());
      const list = res.data?.data || res.data || [];
      setInquiries(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error loading inquiries:", err);
    }
  };

  const handleUpdateInquiryStatus = async (id, status) => {
    try {
      await axios.put(
        `${API_BASE}/inquiries/${id}/status`,
        { status },
        getAuthHeaders()
      );
      showStatus(`Inquiry marked as ${status}!`);
      loadInquiries();
    } catch (err) {
      console.error(err);
      showStatus("Failed to update inquiry status.", "error");
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!window.confirm("Delete this customer inquiry record permanently?")) return;
    try {
      await axios.delete(`${API_BASE}/inquiries/${id}`, getAuthHeaders());
      showStatus("Inquiry deleted!");
      loadInquiries();
    } catch (err) {
      console.error(err);
      showStatus("Failed to delete inquiry.", "error");
    }
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/admin/login");
  };

  if (loading)
    return <p className="admin-loading" style={{ color: "#F7DF1E", padding: "60px", textAlign: "center", fontSize: 18 }}>Loading Admin Panel & SQL Database...</p>;

  // Counts for Plots
  const totalPlots = properties.length;
  const availablePlots = properties.filter((p) => (p.status || "AVAILABLE").toUpperCase() === "AVAILABLE").length;
  const soldPlots = properties.filter((p) => (p.status || "").toUpperCase() === "SOLD").length;
  const upcomingPlots = properties.filter((p) => (p.status || "").toUpperCase() === "UPCOMING").length;

  return (
    <section className="admin-dashboard-section">
      <style>{`
        .admin-dashboard-section {
          padding: 30px 5%;
          max-width: 1300px;
          margin: 0 auto;
          color: #E6EDF3;
          font-family: 'Inter', system-ui, sans-serif;
        }

        .admin-dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          padding-bottom: 18px;
        }

        .admin-tabs {
          display: flex;
          gap: 8px;
          border-bottom: 1px solid rgba(247, 223, 30, 0.25);
          margin-bottom: 24px;
          overflow-x: auto;
          padding-bottom: 4px;
        }

        .admin-tab-btn {
          padding: 10px 18px;
          background: transparent;
          border: none;
          border-bottom: 3px solid transparent;
          color: #C4CDD8;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .admin-tab-btn:hover {
          color: #F7DF1E;
        }

        .admin-tab-btn.active {
          color: #F7DF1E;
          border-bottom-color: #F7DF1E;
          background: rgba(247, 223, 30, 0.05);
          border-radius: 6px 6px 0 0;
        }

        .admin-status-toast {
          padding: 12px 18px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 0.95rem;
          font-weight: 600;
        }

        .admin-status-toast.success {
          background: rgba(22, 163, 74, 0.2);
          border: 1px solid #16a34a;
          color: #4ade80;
        }

        .admin-status-toast.error {
          background: rgba(220, 38, 38, 0.2);
          border: 1px solid #dc2626;
          color: #f87171;
        }

        .admin-card {
          background: #161B22;
          border: 1px solid rgba(247, 223, 30, 0.2);
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 28px;
        }

        .admin-card h3 {
          margin-top: 0;
          margin-bottom: 16px;
          color: #F7DF1E;
          font-size: 1.25rem;
        }

        .admin-stats-bar {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .admin-stat-box {
          background: #161B22;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          padding: 16px;
          text-align: center;
        }

        .admin-stat-num {
          font-size: 2rem;
          font-weight: 800;
          color: #F7DF1E;
          display: block;
        }

        .admin-stat-label {
          font-size: 0.8rem;
          text-transform: uppercase;
          color: #8B949E;
          font-weight: 600;
        }

        .admin-property-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          flex-wrap: wrap;
          gap: 12px;
          transition: background 0.15s ease;
        }

        .admin-property-row:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .admin-status-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .status-available { background: #16a34a; color: white; }
        .status-sold { background: #dc2626; color: white; }
        .status-upcoming { background: #2563eb; color: white; }
        .status-new { background: #eab308; color: #000; }
        .status-contacted { background: #3b82f6; color: #fff; }
        .status-resolved { background: #10b981; color: #fff; }

        .btn-primary, .btn-secondary, .btn-danger, .btn-success {
          padding: 8px 14px;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          font-size: 0.85rem;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .btn-primary { background: #F7DF1E; color: #0b0e16; }
        .btn-primary:hover { background: #ffe75c; }
        .btn-secondary { background: rgba(255, 255, 255, 0.1); color: #E6EDF3; }
        .btn-secondary:hover { background: rgba(255, 255, 255, 0.2); }
        .btn-danger { background: #dc2626; color: white; }
        .btn-danger:hover { background: #b91c1c; }
        .btn-success { background: #16a34a; color: white; }
        .btn-success:hover { background: #15803d; }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.88rem;
        }

        .admin-table th {
          padding: 12px 14px;
          background: rgba(255, 255, 255, 0.04);
          color: #8B949E;
          text-transform: uppercase;
          font-size: 0.75rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .admin-table td {
          padding: 12px 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          vertical-align: middle;
        }
      `}</style>

      {/* HEADER */}
      <div className="admin-dashboard-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: "1.7rem" }}>
              Admin <span style={{ color: "#F7DF1E" }}>Control Panel</span>
            </h2>
            <span style={{ background: "#238636", color: "#fff", fontSize: 11, padding: "2px 8px", borderRadius: 12, fontWeight: 700 }}>
              SQL Connected
            </span>
          </div>
          <p style={{ margin: "4px 0 0", color: "#8B949E", fontSize: 13 }}>
            Everything modified here updates MySQL database and syncs to the public website immediately.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn-secondary" onClick={() => navigate("/")}>
            🌐 View Public Website
          </button>
          <button className="btn-secondary" onClick={handleLogout} style={{ color: "#f87171" }}>
            Logout
          </button>
        </div>
      </div>

      {/* STATUS MESSAGE */}
      {statusMessage.text && (
        <div className={`admin-status-toast ${statusMessage.type}`}>
          {statusMessage.text}
        </div>
      )}

      {/* TABS */}
      <div className="admin-tabs">
        <button
          className={`admin-tab-btn ${activeTab === "plots" ? "active" : ""}`}
          onClick={() => setActiveTab("plots")}
        >
          🏡 Properties & Plots ({properties.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "inquiries" ? "active" : ""}`}
          onClick={() => setActiveTab("inquiries")}
        >
          📩 Customer Inquiries ({inquiries.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "gallery" ? "active" : ""}`}
          onClick={() => setActiveTab("gallery")}
        >
          🖼️ Gallery & Media ({galleryItems.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "company" ? "active" : ""}`}
          onClick={() => setActiveTab("company")}
        >
          🏢 Company & About Info
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "founders" ? "active" : ""}`}
          onClick={() => setActiveTab("founders")}
        >
          👥 Founders & Leadership ({founders.length})
        </button>
      </div>

      {/* =========================================================================
          TAB 1: PROPERTIES & PLOTS
          ========================================================================= */}
      {activeTab === "plots" && (
        <div>
          {/* Stats Bar */}
          <div className="admin-stats-bar">
            <div className="admin-stat-box">
              <span className="admin-stat-num">{totalPlots}</span>
              <span className="admin-stat-label">Total Plots in SQL</span>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-num" style={{ color: "#4ade80" }}>{availablePlots}</span>
              <span className="admin-stat-label">Available</span>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-num" style={{ color: "#f87171" }}>{soldPlots}</span>
              <span className="admin-stat-label">Sold</span>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-num" style={{ color: "#60a5fa" }}>{upcomingPlots}</span>
              <span className="admin-stat-label">Upcoming</span>
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0 }}>Plots & Properties Catalog</h3>
                <span style={{ fontSize: 13, color: "#8B949E" }}>
                  Add, edit, mark sold/available, upload photos, or remove listings.
                </span>
              </div>
              <button className="btn-primary" onClick={() => setShowAddPlotModal(true)}>
                + Add New Plot
              </button>
            </div>

            {properties.length === 0 ? (
              <p style={{ color: "#8B949E", textAlign: "center", padding: "40px" }}>
                No plots found in the database. Click "+ Add New Plot" to create your first listing.
              </p>
            ) : (
              properties.map((p) => (
                <div className="admin-property-row" key={p.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 70, height: 50, borderRadius: 8, overflow: "hidden", background: "#0b0e16", flexShrink: 0 }}>
                      <img
                        src={
                          resolveMediaUrl(p.imageUrl) ||
                          "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=200&fit=crop"
                        }
                        alt={p.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div>
                      <h4 style={{ margin: "0 0 4px", fontSize: "1.05rem" }}>
                        {p.title} {p.plotNumber && <span style={{ color: "#F7DF1E" }}>#{p.plotNumber}</span>}
                      </h4>
                      <p style={{ margin: 0, color: "#8B949E", fontSize: "0.85rem" }}>
                        📍 {p.location} · ₹{p.price ? Number(p.price).toLocaleString("en-IN") : "0"} ·{" "}
                        {p.areaSqft ? `${p.areaSqft} sq.ft` : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span className={`admin-status-badge status-${(p.status || "AVAILABLE").toLowerCase()}`}>
                      {p.status || "AVAILABLE"}
                    </span>

                    {/* Quick Status Toggles */}
                    {p.status !== "AVAILABLE" && (
                      <button
                        className="btn-secondary"
                        style={{ color: "#4ade80", fontSize: 12 }}
                        onClick={() => handleStatusChange(p.id, "AVAILABLE")}
                        title="Mark Available"
                      >
                        ✓ Available
                      </button>
                    )}
                    {p.status !== "SOLD" && (
                      <button
                        className="btn-secondary"
                        style={{ color: "#f87171", fontSize: 12 }}
                        onClick={() => handleStatusChange(p.id, "SOLD")}
                        title="Mark Sold"
                      >
                        ✕ Sold
                      </button>
                    )}
                    {p.status !== "UPCOMING" && (
                      <button
                        className="btn-secondary"
                        style={{ color: "#60a5fa", fontSize: 12 }}
                        onClick={() => handleStatusChange(p.id, "UPCOMING")}
                        title="Mark Upcoming"
                      >
                        Upcoming
                      </button>
                    )}

                    {/* Photo Quick Upload */}
                    <label
                      className="btn-secondary"
                      style={{ fontSize: 12, cursor: "pointer", display: "inline-flex", alignItems: "center", margin: 0 }}
                      title="Upload or change photo"
                    >
                      📷 {uploadingPlotImgId === p.id ? "Uploading..." : "Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleQuickPlotImageUpload(p.id, e.target.files[0])}
                      />
                    </label>

                    {/* Edit */}
                    <button
                      className="btn-secondary"
                      onClick={() => navigate(`/admin/properties/${p.id}/edit`)}
                    >
                      Edit
                    </button>

                    {/* Delete */}
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteProperty(p.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: CUSTOMER INQUIRIES & LEADS (INCOMING DATA)
          ========================================================================= */}
      {activeTab === "inquiries" && (
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0 }}>Customer Inquiries & Site Visit Requests</h3>
              <span style={{ fontSize: 13, color: "#8B949E" }}>
                Every message or booking request submitted on the website is recorded in SQL.
              </span>
            </div>
            <button className="btn-secondary" onClick={loadInquiries}>
              🔄 Refresh Inquiries
            </button>
          </div>

          {inquiries.length === 0 ? (
            <p style={{ color: "#8B949E", textAlign: "center", padding: "40px" }}>
              No inquiries yet. When visitors fill the inquiry form on the Contact page or site visit modal, they will show up here.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Customer Name</th>
                    <th>Phone / Email</th>
                    <th>Plot / Subject</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td style={{ whiteSpace: "nowrap", color: "#8B949E", fontSize: 12 }}>
                        {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString("en-IN") : "Recent"}
                      </td>
                      <td style={{ fontWeight: 700, color: "#E6EDF3" }}>{inq.name}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{inq.phone}</div>
                        {inq.email && <div style={{ fontSize: 11, color: "#8B949E" }}>{inq.email}</div>}
                      </td>
                      <td style={{ color: "#F7DF1E" }}>
                        {inq.plotNumber ? `Plot #${inq.plotNumber}` : inq.subject || "General"}
                      </td>
                      <td style={{ maxWidth: 260, fontSize: 13, color: "#C4CDD8" }}>
                        {inq.message || "No additional message."}
                      </td>
                      <td>
                        <span className={`admin-status-badge status-${(inq.status || "NEW").toLowerCase()}`}>
                          {inq.status || "NEW"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {/* Direct WhatsApp button */}
                          <a
                            href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                              `Hello ${inq.name}, thank you for contacting JS Golden Infra regarding your inquiry.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-success"
                            style={{ textDecoration: "none", fontSize: 11, padding: "4px 8px" }}
                          >
                            WhatsApp
                          </a>
                          {inq.status !== "RESOLVED" && (
                            <button
                              className="btn-secondary"
                              style={{ fontSize: 11, padding: "4px 8px" }}
                              onClick={() => handleUpdateInquiryStatus(inq.id, "RESOLVED")}
                            >
                              ✓ Done
                            </button>
                          )}
                          <button
                            className="btn-danger"
                            style={{ fontSize: 11, padding: "4px 8px" }}
                            onClick={() => handleDeleteInquiry(inq.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 3: GALLERY & MEDIA
          ========================================================================= */}
      {activeTab === "gallery" && (
        <div>
          {/* Upload Card */}
          <div className="admin-card">
            <h3>Upload New Gallery Photo / Video</h3>
            <form onSubmit={handleUploadGallery}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Layout Entrance Phase 1"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 40ft road view with plantation"
                    value={uploadDesc}
                    onChange={(e) => setUploadDesc(e.target.value)}
                    style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                    Select Photo or Video File *
                  </label>
                  <input
                    id="galleryFileInput"
                    type="file"
                    required
                    accept="image/*,video/*"
                    onChange={(e) => setUploadFile(e.target.files[0])}
                    style={{ width: "100%", padding: 8, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn-primary"
                disabled={uploadingGallery}
              >
                {uploadingGallery ? "Uploading Media to SQL..." : "Upload to Website Gallery"}
              </button>
            </form>
          </div>

          {/* Gallery Items Grid */}
          <div className="admin-card">
            <h3>Current Gallery Items ({galleryItems.length})</h3>
            {galleryItems.length === 0 ? (
              <p style={{ color: "#8B949E", textAlign: "center", padding: "40px" }}>
                No gallery media found. Use the upload form above to add photos or videos.
              </p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
                {galleryItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      background: "#0b0e16",
                      borderRadius: 12,
                      border: "1px solid rgba(247, 223, 30, 0.15)",
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div style={{ height: 170, background: "#000", overflow: "hidden" }}>
                      {item.mediaType === "VIDEO" ? (
                        <video src={resolveMediaUrl(item.fileUrl)} controls style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <img
                          src={resolveMediaUrl(item.fileUrl)}
                          alt={item.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      )}
                    </div>
                    <div style={{ padding: 14, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <h4 style={{ margin: "0 0 4px", color: "#F7DF1E", fontSize: "0.95rem" }}>
                          {item.title}
                        </h4>
                        <p style={{ margin: 0, fontSize: "0.8rem", color: "#8B949E" }}>
                          {item.description || "No description"}
                        </p>
                      </div>
                      <button
                        className="btn-danger"
                        style={{ marginTop: 12, width: "100%", justifyContent: "center" }}
                        onClick={() => handleDeleteGalleryItem(item.id)}
                      >
                        Delete from Website
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: COMPANY & ABOUT US INFO (REFLECTED ON MAIN PAGE)
          ========================================================================= */}
      {activeTab === "company" && (
        <div className="admin-card">
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ margin: 0 }}>Company Information & Main Page Content</h3>
            <span style={{ fontSize: 13, color: "#8B949E" }}>
              Changes made here are saved directly into MySQL database (`contact_info` table) and update the Home page, Contact page, and Footer immediately.
            </span>
          </div>

          <form onSubmit={handleSaveContact} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                  Company Name
                </label>
                <input
                  type="text"
                  value={contactForm.companyName}
                  onChange={(e) => setContactForm({ ...contactForm, companyName: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                  Primary Phone Number
                </label>
                <input
                  type="text"
                  value={contactForm.primaryPhone}
                  onChange={(e) => setContactForm({ ...contactForm, primaryPhone: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                  WhatsApp Direct Link
                </label>
                <input
                  type="text"
                  value={contactForm.whatsappLink}
                  onChange={(e) => setContactForm({ ...contactForm, whatsappLink: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                Office / Registered Address
              </label>
              <input
                type="text"
                value={contactForm.address}
                onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#F7DF1E", marginBottom: 4, fontWeight: 700 }}>
                About Us Story (Displayed on Home Page)
              </label>
              <textarea
                rows="5"
                value={contactForm.aboutBusiness}
                onChange={(e) => setContactForm({ ...contactForm, aboutBusiness: e.target.value })}
                style={{ width: "100%", padding: 12, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.4)", color: "#fff", boxSizing: "border-box", lineHeight: 1.6 }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", marginBottom: 4 }}>
                Website Footer Copyright Text
              </label>
              <input
                type="text"
                value={contactForm.footerText}
                onChange={(e) => setContactForm({ ...contactForm, footerText: e.target.value })}
                style={{ width: "100%", padding: 10, borderRadius: 8, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={savingContact}
              style={{ alignSelf: "flex-start", padding: "12px 24px", fontSize: 15 }}
            >
              {savingContact ? "Saving to SQL Database..." : "Save Company & About Info"}
            </button>
          </form>
        </div>
      )}

      {/* =========================================================================
          TAB 5: FOUNDERS & LEADERSHIP (REFLECTED ON HOME PAGE)
          ========================================================================= */}
      {activeTab === "founders" && (
        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0 }}>Founders & Leadership Team</h3>
              <span style={{ fontSize: 13, color: "#8B949E" }}>
                These leaders are displayed dynamically in the "Meet Our Founders" section on the Home page.
              </span>
            </div>
            <button
              className="btn-primary"
              onClick={() => {
                setFounderForm({
                  id: null,
                  name: "",
                  designation: "",
                  bio: "",
                  photoUrl: "",
                  displayOrder: founders.length + 1,
                });
                setFounderPhotoFile(null);
                setShowFounderModal(true);
              }}
            >
              + Add New Founder
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
            {founders.map((f) => (
              <div
                key={f.id}
                style={{
                  background: "#0b0e16",
                  border: "1px solid rgba(247, 223, 30, 0.2)",
                  borderRadius: 12,
                  padding: 18,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden", background: "#222", margin: "0 auto 12px" }}>
                    <img
                      src={resolveMediaUrl(f.photoUrl) || "https://via.placeholder.com/150"}
                      alt={f.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                  <h4 style={{ margin: "0 0 4px", textAlign: "center", color: "#F7DF1E", fontSize: "1.1rem" }}>
                    {f.name}
                  </h4>
                  <div style={{ textAlign: "center", color: "#60a5fa", fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
                    {f.designation}
                  </div>
                  <p style={{ fontSize: 13, color: "#C4CDD8", lineHeight: 1.5, margin: 0 }}>
                    {f.bio}
                  </p>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                  <button
                    className="btn-secondary"
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => {
                      setFounderForm({
                        id: f.id,
                        name: f.name || "",
                        designation: f.designation || "",
                        bio: f.bio || "",
                        photoUrl: f.photoUrl || "",
                        displayOrder: f.displayOrder || 1,
                      });
                      setFounderPhotoFile(null);
                      setShowFounderModal(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="btn-danger"
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => handleDeleteFounder(f.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD NEW PLOT
          ========================================================================= */}
      {showAddPlotModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setShowAddPlotModal(false)}
        >
          <div
            style={{
              background: "#161B22",
              border: "1px solid rgba(247, 223, 30, 0.4)",
              borderRadius: "16px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "26px",
              color: "#E6EDF3",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, color: "#F7DF1E" }}>Add New Plot Listing</h3>
              <button
                type="button"
                onClick={() => setShowAddPlotModal(false)}
                style={{ background: "transparent", border: "none", color: "#C4CDD8", fontSize: 24, cursor: "pointer" }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreatePlot} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Golden Green Valley"
                    value={newPlotForm.title}
                    onChange={(e) => setNewPlotForm({ ...newPlotForm, title: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                    Plot Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. GV-01"
                    value={newPlotForm.plotNumber}
                    onChange={(e) => setNewPlotForm({ ...newPlotForm, plotNumber: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Location *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pitlam Road, Kangti, Sangareddy"
                  value={newPlotForm.location}
                  onChange={(e) => setNewPlotForm({ ...newPlotForm, location: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 250000"
                    value={newPlotForm.price}
                    onChange={(e) => setNewPlotForm({ ...newPlotForm, price: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                    Area (sq.ft) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1500"
                    value={newPlotForm.areaSqft}
                    onChange={(e) => setNewPlotForm({ ...newPlotForm, areaSqft: e.target.value })}
                    style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Status
                </label>
                <select
                  value={newPlotForm.status}
                  onChange={(e) => setNewPlotForm({ ...newPlotForm, status: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="UPCOMING">Upcoming</option>
                  <option value="SOLD">Sold</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Description (Optional)
                </label>
                <textarea
                  rows="3"
                  placeholder="Details about road width, facing, water, electricity, legal titles, etc."
                  value={newPlotForm.description}
                  onChange={(e) => setNewPlotForm({ ...newPlotForm, description: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Upload Plot Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewPlotFile(e.target.files[0])}
                  style={{ width: "100%", padding: 8, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={creatingPlot}
                  style={{ flex: 1, padding: 12 }}
                >
                  {creatingPlot ? "Saving to SQL..." : "Save Plot to Database"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPlotModal(false)}
                  style={{ padding: "12px 18px", background: "transparent", border: "1px solid #444", color: "#C4CDD8", borderRadius: 6, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD / EDIT FOUNDER
          ========================================================================= */}
      {showFounderModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setShowFounderModal(false)}
        >
          <div
            style={{
              background: "#161B22",
              border: "1px solid rgba(247, 223, 30, 0.4)",
              borderRadius: "16px",
              maxWidth: "520px",
              width: "100%",
              padding: "26px",
              color: "#E6EDF3",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, color: "#F7DF1E" }}>
                {founderForm.id ? "Edit Founder Details" : "Add New Founder"}
              </h3>
              <button
                type="button"
                onClick={() => setShowFounderModal(false)}
                style={{ background: "transparent", border: "none", color: "#C4CDD8", fontSize: 24, cursor: "pointer" }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveFounder} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mr. Govardhan Patil"
                  value={founderForm.name}
                  onChange={(e) => setFounderForm({ ...founderForm, name: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Designation / Role *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Founder & CEO"
                  value={founderForm.designation}
                  onChange={(e) => setFounderForm({ ...founderForm, designation: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Bio / Vision Statement
                </label>
                <textarea
                  rows="3"
                  placeholder="Describe their experience, vision, and role in JS Golden Infra Group."
                  value={founderForm.bio}
                  onChange={(e) => setFounderForm({ ...founderForm, bio: e.target.value })}
                  style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
                  Upload Profile Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFounderPhotoFile(e.target.files[0])}
                  style={{ width: "100%", padding: 8, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={savingFounder}
                  style={{ flex: 1, padding: 12 }}
                >
                  {savingFounder ? "Saving..." : "Save Founder to Home Page"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFounderModal(false)}
                  style={{ padding: "12px 18px", background: "transparent", border: "1px solid #444", color: "#C4CDD8", borderRadius: 6, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;