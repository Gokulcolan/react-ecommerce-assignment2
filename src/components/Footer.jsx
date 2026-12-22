import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import "../styles/Footer.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FOOTER_COLUMNS = [
  {
    heading: "Shop",
    links: [
      { label: "New Arrivals", href: "#catalog" },
      { label: "Clothings", href: "#catalog" },
      { label: "Activewear", href: "#catalog" },
      { label: "Accessories", href: "#catalog" },
      { label: "Home & Decor", href: "#catalog" },
    ],
  },
  {
    heading: "Editorial",
    links: [
      { label: "Collections", href: "#collections" },
      { label: "Capsule Edit", href: "#promo-banners" },
      { label: "Lookbook", href: "#catalog" },
      { label: "About TechnoSport", href: "#top" },
    ],
  },
  {
    heading: "Customer Care",
    links: [
      { label: "Shipping & Delivery", href: "#shipping" },
      { label: "Returns & Exchanges", href: "#returns" },
      { label: "Size Guide", href: "#size-guide" },
      { label: "Contact Support", href: "#contact" },
    ],
  },
];

const PAYMENT_METHODS = ["UPI", "Visa", "Mastercard", "RuPay", "NetBanking"];

function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // "idle" | "error" | "subscribed"

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_REGEX.test(trimmed)) {
      setStatus("error");
      return;
    }

    setStatus("subscribed");
    setEmail("");
  };

  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand-col">
            <p className="footer-logo">TechnoSport</p>
            <p className="footer-blurb">
              Minimalist wardrobe essentials, objects, and seasonal edits
              curated for everyday longevity.
            </p>

            <form className="footer-newsletter" onSubmit={handleSubmit} noValidate>
              <label htmlFor="footer-email" className="footer-label">
                Join the dispatch
              </label>
              <div className="footer-input-row">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  placeholder="Enter your email"
                  autoComplete="email"
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                />
                <button type="submit" aria-label="Subscribe to newsletter">
                  {status === "subscribed" ? (
                    <Check size={16} />
                  ) : (
                    <ArrowRight size={16} />
                  )}
                </button>
              </div>

              {status === "error" && (
                <p className="footer-feedback is-error" role="alert">
                  Please enter a valid email address.
                </p>
              )}
              {status === "subscribed" && (
                <p className="footer-feedback is-success" role="status">
                  You&apos;re subscribed to TechnoSport updates.
                </p>
              )}
            </form>
          </div>

          <div className="footer-columns">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="footer-col">
                <h3>{col.heading}</h3>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-meta">
            <span>© {new Date().getFullYear()} TechnoSport. All rights reserved.</span>
            <span className="footer-divider" aria-hidden="true">
              ·
            </span>
            <span>INR (₹)</span>
          </div>

          <div className="footer-payments" aria-label="Accepted payment methods">
            {PAYMENT_METHODS.map((method) => (
              <span key={method} className="footer-payment-pill">
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;