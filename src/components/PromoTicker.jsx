import { Zap } from "lucide-react";
import "../styles/HomeSections.css";

const TICKER_ITEMS = [
  "FREE SHIPPING ON ALL ORDERS OVER $20.00",
  "RETURNS ARE FREE WITHIN 14 DAYS",
  "NEW ARRIVALS ADDED WEEKLY",
  "SECURE CHECKOUT & EASY EXCHANGES",
];

const TICKER_TRACKS = [
  { id: "primary", hidden: false },
  { id: "loop", hidden: true },
];

const PromoTicker = () => {
  return (
    <div className="promo-ticker" aria-label="Store promotions">
      <div className="promo-ticker-track">
        {TICKER_TRACKS.map((track) =>
          TICKER_ITEMS.map((text) => (
            <div
              key={`${track.id}-${text}`}
              className="promo-ticker-item"
              aria-hidden={track.hidden || undefined}
            >
              <span>{text}</span>
              <Zap size={13} className="promo-ticker-icon" aria-hidden="true" />
            </div>
          )),
        )}
      </div>
    </div>
  );
};

export default PromoTicker;