import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE, resolveMediaUrl } from "../api";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    price: "",
    areaSqft: "",
    plotNumber: "",
    description: "",
    status: "AVAILABLE",
    imageUrl: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) {
      alert("Please log in as admin first.");
      navigate("/admin/login");
      return;
    }

    axios
      .get(`${API_BASE}/plots/${id}`)
      .then((res) => {
        const plot = res.data?.data || res.data;
        if (plot) {
          setFormData({
            title: plot.title || "",
            location: plot.location || "",
            price: plot.price != null ? plot.price : "",
            areaSqft: plot.areaSqft != null ? plot.areaSqft : "",
            plotNumber: plot.plotNumber || "",
            description: plot.description || "",
            status: plot.status || "AVAILABLE",
            imageUrl: plot.imageUrl || "",
          });
        }
      })
      .catch((err) => {
        console.error("Failed to load plot:", err);
        setError("Could not load plot details.");
      })
      .finally(() => setLoading(false));
  }, [id, token, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title: formData.title,
        location: formData.location,
        price: parseFloat(formData.price) || 0,
        areaSqft: parseFloat(formData.areaSqft) || 0,
        plotNumber: formData.plotNumber,
        description: formData.description,
        status: formData.status,
      };

      await axios.put(`${API_BASE}/plots/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (photoFile) {
        const fileData = new FormData();
        fileData.append("file", photoFile);
        await axios.post(`${API_BASE}/plots/${id}/upload`, fileData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      alert("Plot updated successfully in database!");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Update error:", err);
      const msg =
        err.response?.data?.message ||
        "Update failed. Please check your admin login session.";
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <p style={{ color: "#fff", padding: "40px", textAlign: "center" }}>Loading plot details...</p>;
  if (error)
    return <p style={{ color: "#f87171", padding: "40px", textAlign: "center" }}>{error}</p>;

  return (
    <section
      style={{
        maxWidth: 640,
        margin: "40px auto",
        padding: "30px",
        background: "#161B22",
        borderRadius: 16,
        color: "#E6EDF3",
        border: "1px solid rgba(247, 223, 30, 0.3)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ color: "#F7DF1E", margin: 0, fontSize: "1.4rem" }}>
          Edit Plot #{formData.plotNumber || id}
        </h2>
        <button
          onClick={() => navigate("/admin/dashboard")}
          style={{ background: "transparent", border: "1px solid #444", color: "#C4CDD8", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}
        >
          &larr; Back to Dashboard
        </button>
      </div>

      {formData.imageUrl && (
        <div style={{ height: 160, borderRadius: 10, overflow: "hidden", marginBottom: 16, background: "#0b0e16" }}>
          <img
            src={resolveMediaUrl(formData.imageUrl)}
            alt="Current plot preview"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
              Title *
            </label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Plot Title"
              required
              style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
              Plot Number
            </label>
            <input
              name="plotNumber"
              value={formData.plotNumber}
              onChange={handleChange}
              placeholder="e.g. GV-01"
              style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
            Location *
          </label>
          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Location"
            required
            style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
              Price (₹) *
            </label>
            <input
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              placeholder="Price in ₹"
              required
              style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
              Area (sq.ft) *
            </label>
            <input
              name="areaSqft"
              type="number"
              value={formData.areaSqft}
              onChange={handleChange}
              placeholder="Area in Sq.Ft"
              required
              style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
          >
            <option value="AVAILABLE">Available</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="SOLD">Sold</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
            Description
          </label>
          <textarea
            name="description"
            rows="3"
            value={formData.description}
            onChange={handleChange}
            placeholder="Plot features and specifications"
            style={{ width: "100%", padding: 10, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, textTransform: "uppercase", color: "#C4CDD8", display: "block", marginBottom: 4 }}>
            Replace / Upload New Photo (Optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files[0])}
            style={{ width: "100%", padding: 8, borderRadius: 6, background: "#0b0e16", border: "1px solid rgba(247, 223, 30, 0.3)", color: "#fff", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <button
            type="submit"
            disabled={saving}
            style={{ flex: 1, padding: "12px", background: "#F7DF1E", color: "#0b0e16", fontWeight: "bold", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 15 }}
          >
            {saving ? "Saving Changes..." : "Save Changes to Database"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            style={{ padding: "12px 20px", background: "transparent", color: "#C4CDD8", border: "1px solid #444", borderRadius: 8, cursor: "pointer" }}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditProperty;