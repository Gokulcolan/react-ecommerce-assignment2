import { Zap } from "lucide-react";
import "../styles/HomeSections.css";
import { TICKER_ITEMS, TICKER_TRACKS } from "../data/product";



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