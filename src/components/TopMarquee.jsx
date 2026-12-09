function TopMarquee() {
  const messages = [
    "🔥 Hurry up! Plots are selling fast",
    "🤝 Where trust is built and dreams come true",
    "📞 For queries, contact us"
  ];

  // Repeated so the strip has enough content to loop seamlessly
  const track = [...messages, ...messages, ...messages];

  return (
    <div
      style={{
        width: "100%",
        overflow: "hidden",
        background: "linear-gradient(90deg, #B8860B, #D4AF37, #B8860B)",
        borderBottom: "1px solid #8a6a12",
        position: "relative",
        zIndex: 50,
      }}
    >
      <style>{`
        @keyframes marquee-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .marquee-track {
          animation: marquee-scroll 22s linear infinite;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track {
            animation: none;
          }
        }
      `}</style>
      <div
        className="marquee-track"
        style={{
          display: "flex",
          width: "max-content",
          whiteSpace: "nowrap",
          padding: "10px 0",
        }}
      >
        {[...track, ...track].map((msg, i) => (
          <span
            key={i}
            style={{
              display: "inline-flex",
              alignItems: "center",
              fontFamily: "'Inter', system-ui, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: "0.02em",
              color: "#1a1200",
              padding: "0 28px",
            }}
          >
            {msg}
            <span style={{ margin: "0 28px", color: "#5a430c" }}>•</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default TopMarquee;