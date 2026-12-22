import "../styles/ExploreCollections.css";

import clsImg1 from "../assets/Collections/cls-circle1.avif";
import clsImg2 from "../assets/Collections/cls-circle2.avif";
import clsImg3 from "../assets/Collections/cls-circle3.avif";
import clsImg4 from "../assets/Collections/cls-circle4.avif";
import clsImg5 from "../assets/Collections/cls-circle5.avif";
import clsImg6 from "../assets/Collections/gallery-4.avif";

const COLLECTIONS = [
  { id: "new-in", label: "New In", image: clsImg1 },
  { id: "promotion", label: "Promotion", image: clsImg2 },
  { id: "clothing", label: "Clothing", image: clsImg3 },
  { id: "shoes", label: "Shoes", image: clsImg4 },
  { id: "bags", label: "Bags", image: clsImg5 },
  { id: "accessories", label: "Accessories", image: clsImg6 },
];

const scrollToCatalog = () => {
  const target =
    document.querySelector(".catalog-section") ||
    document.querySelector(".catalog-toolbar");
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const ExploreCollections = ({ onSelectCategory, onNavigate }) => {
  const handleCollectionClick = (item) => {
    if (onNavigate) {
      onNavigate(item);
      return;
    }

    if (onSelectCategory) {
      onSelectCategory(item.id);
      return;
    }

    scrollToCatalog();
  };

  return (
    <section className="collections-section" aria-label="Explore collections">
      <div className="collections-heading">
        <div>
          <p className="collections-subtitle">DISCOVER MORE</p>
          <h2>Explore Collections</h2>
        </div>
      </div>

      <div className="collections-track">
        {COLLECTIONS.map((item) => (
          <button
            type="button"
            key={item.id}
            className="collection-card"
            onClick={() => handleCollectionClick(item)}
          >
            <div className="collection-circle">
              <img
                src={item.image}
                alt={item.label}
                className="collection-image"
                draggable={false}
              />
            </div>

            <span className="collection-label">{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default ExploreCollections;