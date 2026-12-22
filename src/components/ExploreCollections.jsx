import { COLLECTIONS } from "../data/product";
import "../styles/ExploreCollections.css";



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