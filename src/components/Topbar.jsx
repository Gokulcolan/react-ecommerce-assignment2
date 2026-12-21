import { useEffect, useState } from "react";
import { FaTwitter, FaInstagram, FaYoutube } from "react-icons/fa";
import "../styles/Topbar.css";

const MESSAGE_ROTATION_MS = 3000;

const MESSAGES = [
  {
    id: "free-shipping",
    content: (
      <>
        FREE SHIPPING ON ALL ORDERS OVER{" "}
        <span className="highlight-price">$20.00</span>
      </>
    ),
  },
  {
    id: "midseason-sale",
    content: (
      <>
        Midseason Sale: <span className="highlight-price">20%</span> Off - Auto
        Applied at Checkout - Limited Time Only.
      </>
    ),
  },
];

const SOCIAL_LINKS = [
  { id: "twitter", label: "Twitter", href: "#twitter", Icon: FaTwitter },
  { id: "instagram", label: "Instagram", href: "#instagram", Icon: FaInstagram },
  { id: "youtube", label: "YouTube", href: "#youtube", Icon: FaYoutube },
];

const CURRENCIES = ["USD", "INR"];
const LANGUAGES = ["English", "Tamil"];

const Topbar = ({
  currency,
  onCurrencyChange,
  language,
  onLanguageChange,
}) => {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [localCurrency, setLocalCurrency] = useState("INR");
  const [localLanguage, setLocalLanguage] = useState("English");

  const activeCurrency = currency ?? localCurrency;
  const activeLanguage = language ?? localLanguage;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % MESSAGES.length);
    }, MESSAGE_ROTATION_MS);

    return () => clearInterval(interval);
  }, []);

  const handleCurrencyChange = (event) => {
    const nextCurrency = event.target.value;
    setLocalCurrency(nextCurrency);
    onCurrencyChange?.(nextCurrency);
  };

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;
    setLocalLanguage(nextLanguage);
    onLanguageChange?.(nextLanguage);
  };

  return (
    <div className="topbar" role="region" aria-label="Store announcements">
      <div className="topbar-socials">
        {SOCIAL_LINKS.map(({ id, label, href, Icon }) => (
          <a key={id} href={href} aria-label={label}>
            <Icon aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="topbar-message-wrapper">
        <div
          className="topbar-message-track"
          style={{
            transform: `translateY(-${currentMessage * 100}%)`,
          }}
        >
          {MESSAGES.map((message) => (
            <div className="topbar-message" key={message.id}>
              {message.content}
            </div>
          ))}
        </div>
      </div>

      <div className="topbar-settings">
        <select
          aria-label="Currency"
          value={activeCurrency}
          onChange={handleCurrencyChange}
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>

        <span className="topbar-divider" aria-hidden="true">
          |
        </span>

        <select
          aria-label="Language"
          value={activeLanguage}
          onChange={handleLanguageChange}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default Topbar;