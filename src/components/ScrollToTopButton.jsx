import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import "../styles/ScrollToTopButton.css";

function ScrollToTopButton({ threshold = 360 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const nextVisible = window.scrollY > threshold;
      setVisible((prev) => (prev === nextVisible ? prev : nextVisible));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      className={`scroll-to-top-btn ${visible ? "is-visible" : ""}`}
      onClick={handleClick}
      aria-label="Scroll back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp size={18} strokeWidth={2} />
    </button>
  );
}

export default ScrollToTopButton;