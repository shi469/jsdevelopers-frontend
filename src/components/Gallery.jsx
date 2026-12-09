import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import PageToast from "../pages/PageToast";
import { BACKEND_URL, resolveMediaUrl } from "../api";
import { useAuth } from "../context/AuthContext";
import img1 from "../assets/js image.jpeg";
import img2 from "../assets/js inflayout.jpeg";
import img3 from "../assets/js infra.jpeg";
import img4 from "../assets/js map.jpeg";
import img5 from "../assets/js infra1.jpeg";
import img6 from "../assets/js infgov.jpeg";
import img7 from "../assets/js dev infra sale1.jpeg";
import galleryVideo from "../assets/js developers v.mp4";
import img8 from "../assets/js voucher.jpeg";

function Gallery() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN" || localStorage.getItem("role") === "ADMIN";
  const cameFromGate = location.state?.fromGate;
  const [gateOpen, setGateOpen] = useState(false);

  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cameFromGate) {
      const timer = setTimeout(() => setGateOpen(true), 80);
      return () => clearTimeout(timer);
    } else {
      setGateOpen(true);
    }
  }, [cameFromGate]);

  useEffect(() => {
    axios
      .get(`${BACKEND_URL}/api/gallery?t=${Date.now()}`)
      .then((res) => {
        const items = res.data?.data || res.data || [];
        if (Array.isArray(items)) {
          setGalleryItems(items);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch gallery items from backend:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const staticImages = [
    { src: img1, alt: "Project 1" },
    { src: img2, alt: "Project 2" },
    { src: img3, alt: "Project 3" },
    { src: img4, alt: "Project 4" },
    { src: img5, alt: "Project 5" },
    { src: img6, alt: "Project 6" },
    { src: img7, alt: "Project 7" },
    { src: img8, alt: "Project 8" },
  ];

  const uploadedImages = galleryItems.filter(
    (item) => (item.mediaType || "IMAGE").toUpperCase() === "IMAGE"
  );
  const uploadedVideos = galleryItems.filter(
    (item) => (item.mediaType || "").toUpperCase() === "VIDEO"
  );

  return (
    <>
      <PageToast
        icon="🖼️"
        title="Our Success Gallery"
        message="Take a look at the projects and milestones we're proud of."
      />

      <style>{`
        .gallery-item {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(247, 223, 30, 0.15);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .gallery-item:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4);
          border-color: rgba(247, 223, 30, 0.4);
        }

        .gallery-item img {
          width: 100%;
          height: 220px;
          object-fit: cover;
          display: block;
        }

        .gallery-item-caption {
          padding: 10px 14px;
          background: rgba(14, 18, 28, 0.95);
          border-top: 1px solid rgba(247, 223, 30, 0.12);
          text-align: left;
        }

        .gallery-item-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #F7DF1E;
          margin: 0 0 3px 0;
          text-transform: capitalize;
        }

        .gallery-item-desc {
          font-size: 0.8rem;
          color: #C4CDD8;
          margin: 0;
          line-height: 1.4;
        }

        .gallery-loading-text {
          color: #C4CDD8;
          padding: 24px;
          font-size: 0.95rem;
          text-align: center;
          width: 100%;
          grid-column: 1 / -1;
        }

        .gallery-subheading {
          font-size: 1.15rem;
          color: #C4CDD8;
          margin: 24px 0 16px;
          text-align: left;
          border-left: 3px solid #F7DF1E;
          padding-left: 10px;
        }

        @media (max-width: 768px) {
          .gallery-section {
            padding: 40px 4%;
          }

          .gallery-title {
            font-size: 1.4rem;
          }

          .gallery-grid {
            grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
            gap: 0.75rem;
          }

          .gallery-video-section {
            padding: 40px 4%;
          }

          .gallery-video-wrap {
            width: 100%;
          }

          .gallery-video {
            width: 100%;
            height: auto;
          }
        }

        @media (max-width: 480px) {
          .gallery-grid {
            grid-template-columns: 1fr 1fr;
            gap: 0.5rem;
          }
        }
      `}</style>

      {cameFromGate && (
        <div className={`gate-open-overlay ${gateOpen ? "open" : ""}`}>
          <div className="gate-open-panel left" />
          <div className="gate-open-panel right" />
        </div>
      )}

      <section className="gallery-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: 12 }}>
          <h2 className="gallery-title" style={{ margin: 0 }}>
            Our <span className="accent">Gallery</span>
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
              + Upload & Manage Media in Admin
            </button>
          )}
        </div>

        {loading && (
          <p className="gallery-loading-text">Loading gallery items from database...</p>
        )}

        <div className="gallery-grid">
          {/* 1. Admin-uploaded photos */}
          {uploadedImages.map((item) => (
            <div className="gallery-item" key={`uploaded-${item.id}`}>
              <img
                src={resolveMediaUrl(item.fileUrl)}
                alt={item.title || "Gallery Item"}
                loading="lazy"
              />
              {(item.title || item.description) && (
                <div className="gallery-item-caption">
                  {item.title && (
                    <h4 className="gallery-item-title">{item.title}</h4>
                  )}
                  {item.description && (
                    <p className="gallery-item-desc">{item.description}</p>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* 2. Static showcase photos */}
          {(!loading && uploadedImages.length === 0
            ? staticImages
            : staticImages
          ).map((img, i) => (
            <div className="gallery-item" key={`static-${i}`}>
              <img src={img.src} alt={img.alt} loading="lazy" />
              <div className="gallery-item-caption">
                <h4 className="gallery-item-title">{img.alt}</h4>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="gallery-video-section">
        <h2 className="gallery-title">
          Watch Our <span className="accent">Story</span>
        </h2>

        {/* Dynamic uploaded videos */}
        {uploadedVideos.map((video) => (
          <div
            className="gallery-video-wrap"
            key={`video-${video.id}`}
            style={{ marginBottom: "2rem" }}
          >
            <video
              src={resolveMediaUrl(video.fileUrl)}
              controls
              playsInline
              preload="metadata"
              className="gallery-video"
            >
              Your browser doesn't support embedded videos.
            </video>
            {(video.title || video.description) && (
              <div className="gallery-item-caption">
                {video.title && (
                  <h4 className="gallery-item-title">{video.title}</h4>
                )}
                {video.description && (
                  <p className="gallery-item-desc">{video.description}</p>
                )}
              </div>
            )}
          </div>
        ))}

        {/* Default Story Video */}
        <div className="gallery-video-wrap">
          <video
            src={galleryVideo}
            controls
            playsInline
            preload="metadata"
            className="gallery-video"
          >
            Your browser doesn't support embedded videos.
          </video>
        </div>
      </section>
    </>
  );
}

export default Gallery;
