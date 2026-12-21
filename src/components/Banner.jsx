import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import slide1Img from "../assets/Banner/slider-fashion-eleganNest3.avif";
import slide2Img from "../assets/Banner/slider-fashion-eleganNest2.avif";
import slide3Img from "../assets/Banner/slider-fashion-eleganNest1.avif";
import "../styles/Banner.css";

const SLIDES = [
  {
    id: 1,
    subtitle: "NEW SEASON COLLECTION",
    title: "Discover Your",
    highlight: "Style",
    description:
      "Explore our latest collection with amazing styles and exclusive offers.",
    image: slide1Img,
    alt: "Latest fashion collection",
  },
  {
    id: 2,
    subtitle: "EFFORTLESS ELEGANCE",
    title: "Mix & Match",
    highlight: "Layers",
    description:
      "Create endless styles with our versatile layers for every occasion.",
    image: slide2Img,
    alt: "Mix and match fashion layers",
  },
  {
    id: 3,
    subtitle: "LIMITED EDITION DROP",
    title: "Modern Wardrobe",
    highlight: "Essentials",
    description:
      "Timeless silhouettes and comfortable fabrics designed for daily wear.",
    image: slide3Img,
    alt: "Modern wardrobe essentials",
  },
];

const AUTO_SLIDE_MS = 5000;

const Banner = ({ onShopClick }) => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = () => {
    setCurrent((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isPaused) return undefined;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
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
        {SLIDES.map((slide, index) => (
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
        {SLIDES.map((slide, index) => (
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