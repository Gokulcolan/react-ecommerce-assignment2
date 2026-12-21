import { ArrowUpRight, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import "../styles/SpecialOfferSection.css";
import LeftImage from "../assets/SpecialOffer/banner-w-text1.avif";
import RightImage from "../assets/SpecialOffer/banner-w-text2.avif";

const TRUST_ITEMS = [
  {
    icon: RotateCcw,
    title: "14-Day Returns",
    subtitle: "Risk-free shopping with easy returns.",
  },
  {
    icon: Truck,
    title: "Free Shipping",
    subtitle: "No extra costs, just the price you see.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    subtitle: "24/7 support, always here just for you.",
  },
  {
    icon: ShieldCheck,
    title: "Member Discounts",
    subtitle: "Special prices for our loyal customers.",
  },
];

const scrollToCatalog = () => {
  const target =
    document.querySelector(".catalog-section") ||
    document.querySelector(".catalog-toolbar");
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function SpecialOfferSection({
  leftImage = LeftImage,
  rightImage = RightImage,
  onExplore,
}) {
  const handleExplore = () => {
    if (onExplore) {
      onExplore();
      return;
    }

    scrollToCatalog();
  };

  return (
    <section
      className="offer-trust-section"
      aria-label="Special offer and guarantees"
    >
      <div className="offer-collage">
        <div className="offer-photo offer-photo--left">
          {leftImage && (
            <img src={leftImage} alt="Special offer lookbook left" />
          )}
        </div>

        <div className="offer-card">
          <h2>
            Special Offer!
            <br />
            This Week Only
          </h2>
          <p>Reserved for special occasions</p>
          <button type="button" className="offer-cta" onClick={handleExplore}>
            <span>Explore Collection</span>
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="offer-photo offer-photo--right">
          {rightImage && (
            <img src={rightImage} alt="Special offer lookbook right" />
          )}
        </div>
      </div>

      <div className="trust-strip">
        {TRUST_ITEMS.map(({ icon: Icon, title, subtitle }) => (
          <div key={title} className="trust-item">
            <Icon
              size={28}
              strokeWidth={1.5}
              className="trust-icon"
              aria-hidden="true"
            />
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default SpecialOfferSection;