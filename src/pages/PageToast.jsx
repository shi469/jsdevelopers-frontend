import { useState, useEffect } from "react";

/**
 * Shows a small dismissible popup whenever the page it's placed on mounts
 * (i.e. whenever someone navigates to that page).
 *
 * Usage:
 *   <PageToast icon="🏠" title="Welcome back to Home!" message="Do visit more of our features while you're here." />
 */
function PageToast({ icon, title, message, duration = 3500 }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div className="page-toast" role="status">
      <span className="page-toast-icon">{icon}</span>
      <div className="page-toast-text">
        <strong>{title}</strong>
        <span>{message}</span>
      </div>
      <button
        className="page-toast-close"
        aria-label="Dismiss"
        onClick={() => setVisible(false)}
      >
        ×
      </button>
    </div>
  );
}

export default PageToast;