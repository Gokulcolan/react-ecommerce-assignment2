import { ArrowUpRight } from "lucide-react";
import "../styles/PromoBanner.css";

import clsImg1 from "../assets/PromoBanner/banner-cls3.avif";
import clsImg2 from "../assets/PromoBanner/banner-cls4.avif";
import clsImg3 from "../assets/PromoBanner/banner-cls5.avif";

const BANNERS = [
  {
    id: "capsule",
    title: "Capsule Collection",
    subtitle: "UP TO 40% OFF",
    cta: "Shop Collection",
    image: clsImg1,
  },
  {
    id: "resort",
    title: "Resort Edit",
    subtitle: "NEW ARRIVALS",
    cta: "Shop Collection",
    image: clsImg2,
  },
  {
    id: "crossbody",
    title: "Crossbody Bag",
    subtitle: "UP TO 40% OFF",
    cta: "Shop Collection",
    image: clsImg3,
  },
];

const scrollToCatalog = () => {
  const target =
    document.querySelector(".catalog-section") ||
    document.querySelector(".catalog-toolbar");
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const PromoBanners = ({ onSelect }) => {
  const handleSelect = (item) => {
    if (onSelect) {
      onSelect(item);
      return;
    }

    scrollToCatalog();
  };

  return (
    <section
      id="promo-banners"
      className="promo-grid"
      aria-label="Promotional collections"
    >
      {BANNERS.map((item) => (
        <article
          key={item.id}
          className="promo-card"
          onClick={() => handleSelect(item)}
        >
          <img src={item.image} alt={item.title} />

          <div className="promo-overlay">
            <div className="promo-copy">
              <p>{item.subtitle}</p>
              <h3>{item.title}</h3>
            </div>

            <button
              type="button"
              className="promo-btn"
              onClick={(event) => {
                event.stopPropagation();
                handleSelect(item);
              }}
            >
              <span>{item.cta}</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </article>
      ))}
    </section>
  );
};

export default PromoBanners;