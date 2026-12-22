import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import "../styles/Banner.css";
import { BANNER_SLIDES } from "../data/product";


const AUTO_SLIDE_MS = 5000;

const Banner = ({ onShopClick }) => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = () => {
    setCurrent((prev) => (prev === BANNER_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? BANNER_SLIDES.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isPaused) return undefined;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev === BANNER_SLIDES.length - 1 ? 0 : prev + 1));
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handleShopClick = () => {
    if (onShopClick) {
      onShopClick();
      return;
    }

    const target =
      document.querySelector(".catalog-section") ||
      document.querySelector(".catalog-toolbar");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      className="banner"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="banner-track"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {BANNER_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`banner-slide ${index === current ? "active" : ""}`}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className="banner-bg-image"
            />

            <div className="banner-content">
              <p className="banner-subtitle">{slide.subtitle}</p>
              <h1>
                {slide.title} <span>{slide.highlight}</span>
              </h1>
              <p className="banner-description">{slide.description}</p>
              <button
                type="button"
                className="banner-btn"
                onClick={handleShopClick}
              >
                <span>Shop Now</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="banner-arrow left"
        onClick={prevSlide}
        aria-label="Previous slide"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        type="button"
        className="banner-arrow right"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        <ChevronRight size={22} />
      </button>

      <div className="banner-dots">
        {BANNER_SLIDES.map((slide, index) => (
          <button
            type="button"
            key={slide.id}
            className={`banner-dot ${index === current ? "active" : ""}`}
            onClick={() => setCurrent(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default Banner;