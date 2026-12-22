import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Star,
  X,
} from "lucide-react";
import "../styles/ProductQuickViewModal.css";

const SIZE_CATEGORIES = new Set(["Activewear", "Clothings", "Mens Clothing"]);
const DEFAULT_SIZES = ["XS", "S", "M", "L", "XL"];

const getImageUrl = (entry) => {
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  return entry.url ?? entry.src ?? "";
};

const getImageLabel = (entry, index) => {
  if (entry && typeof entry === "object" && entry.label) return entry.label;
  return `Pose ${index + 1}`;
};

const QuickViewAccordion = ({ id, question, answer, isOpen, onToggle }) => (
  <div className="quick-view-acc-item">
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={`qv-panel-${id}`}
      onClick={() => onToggle(id)}
    >
      <span>{question}</span>
      <ChevronDown size={16} className={isOpen ? "rotated" : ""} />
    </button>
    {isOpen && <p id={`qv-panel-${id}`}>{answer}</p>}
  </div>
);

const ProductQuickViewModal = ({
  product,
  galleryImages = [],
  initialColorHex,
  initialImageIdx = 0,
  onClose,
  onColorChange,
  onAddToCart,
  onBuyNow,
}) => {
  const images = useMemo(() => {
    if (!product) return [];
    const source =
      Array.isArray(galleryImages) && galleryImages.length > 0
        ? galleryImages
        : product.images?.length > 0
          ? product.images
          : product.image
            ? [product.image]
            : [];
    return source
      .map((entry, index) => ({
        label: getImageLabel(entry, index),
        url: getImageUrl(entry),
      }))
      .filter((item) => Boolean(item.url));
  }, [product, galleryImages]);

  const colors = product?.colors ?? [];

  const sizes = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.sizes) && product.sizes.length > 0) {
      return product.sizes;
    }
    return SIZE_CATEGORIES.has(product.category) ? DEFAULT_SIZES : [];
  }, [product]);

  const [imageIdx, setImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(() => {
    const matched = colors.find(
      (c) => c.hex === initialColorHex && !c.disabled && c.stock !== 0,
    );
    const firstEnabled = colors.find((c) => !c.disabled && c.stock !== 0);
    return (matched ?? firstEnabled ?? colors[0])?.name ?? "";
  });
  const [selectedSize, setSelectedSize] = useState(() => {
    const first = sizes[0];
    return typeof first === "string" ? first : (first?.label ?? "");
  });
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    if (!product) return;
    const matched = colors.find(
      (c) => c.hex === initialColorHex && !c.disabled && c.stock !== 0,
    );
    const firstEnabledColor = colors.find((c) => !c.disabled && c.stock !== 0);
    const firstSize = sizes[0];

    setImageIdx(images.length > 0 ? initialImageIdx % images.length : 0);
    setQuantity(1);
    setSelectedColor((matched ?? firstEnabledColor ?? colors[0])?.name ?? "");
    setSelectedSize(
      typeof firstSize === "string" ? firstSize : (firstSize?.label ?? ""),
    );
    setOpenFaq(null);
  }, [product?.id, initialColorHex, initialImageIdx, images.length, colors, sizes]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
      if (event.key === "ArrowRight" && images.length > 1) {
        setImageIdx((prev) => (prev + 1) % images.length);
      }
      if (event.key === "ArrowLeft" && images.length > 1) {
        setImageIdx((prev) => (prev - 1 + images.length) % images.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, images.length]);

  if (!product) return null;

  const title = product.name ?? product.title ?? "Product";
  const activePose = images[imageIdx] ?? images[0];
  const selectedImage = activePose?.url ?? "";
  const activeColorObj =
    colors.find((c) => c.name === selectedColor) ?? colors[0];

  const compareAt = product.originalPrice ?? product.compareAt;
  const rating = Number(product.rating ?? 0);
  const reviewCount = Number(product.reviewCount ?? 0);
  const filledStars = Math.round(rating);

  const description =
    product.description ||
    `${title} by ${product.brand || "our studio"} in ${
      product.category || "this collection"
    }, crafted for everyday comfort and easy styling.`;

  const stock = product.stock ?? 0;
  const isInStock = product.availability !== "Out of Stock" && stock > 0;
  const hasMultipleSlides = images.length > 1;

  const stepImage = (delta) => {
    if (!hasMultipleSlides) return;
    setImageIdx((prev) => (prev + delta + images.length) % images.length);
  };

  const buildCartPayload = () => ({
    ...product,
    image: selectedImage || product.image || product.posterUrl || "",
    quantity,
    selectedColor,
    selectedSize: sizes.length > 0 ? selectedSize : null,
    color: activeColorObj,
    pose: activePose,
  });

  const handleAddToCart = () => {
    onAddToCart?.(buildCartPayload());
    onClose?.();
  };

  const handleBuyNow = () => {
    onBuyNow?.(buildCartPayload());
    onClose?.();
  };

  const toggleFaq = (id) => {
    setOpenFaq((prev) => (prev === id ? null : id));
  };

  return createPortal(
    <div className="quick-view-overlay" onClick={onClose}>
      <div
        className="quick-view-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="quick-view-close"
          onClick={onClose}
          aria-label="Close quick view"
          autoFocus
        >
          <X size={22} />
        </button>

        <div className="quick-view-content">
          <div
            className={`quick-view-gallery ${
              hasMultipleSlides ? "has-slides" : "is-single-slide"
            }`}
          >
            <div className="quick-view-main-image">
              {selectedImage && (
                <img
                  src={selectedImage}
                  alt={`${title} - ${activePose?.label ?? "view"}`}
                />
              )}
            </div>

            {hasMultipleSlides && (
              <div className="quick-view-thumb-bar">
                <button
                  type="button"
                  className="quick-view-thumb-nav"
                  onClick={() => stepImage(-1)}
                  aria-label="Previous pose"
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="quick-view-thumbnails">
                  {images.map((image, index) => (
                    <button
                      key={`${image.url}-${index}`}
                      type="button"
                      className={`thumbnail-button ${
                        imageIdx === index ? "active" : ""
                      }`}
                      onClick={() => setImageIdx(index)}
                      aria-label={`View ${image.label} image`}
                      aria-pressed={imageIdx === index}
                    >
                      <img src={image.url} alt={`${title} - ${image.label}`} />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="quick-view-thumb-nav"
                  onClick={() => stepImage(1)}
                  aria-label="Next pose"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="quick-view-details">
            {product.category && (
              <p className="quick-view-category">{product.category}</p>
            )}

            <h2>{title}</h2>

            <div className="quick-view-rating-row">
              <div
                className="quick-view-stars"
                aria-label={`${rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={15}
                    className={index < filledStars ? "filled" : ""}
                    fill={index < filledStars ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <span className="quick-view-review-count">
                ({reviewCount} reviews)
              </span>
            </div>

            {product.brand && (
              <p className="quick-view-brand">Brand: {product.brand}</p>
            )}

            <div className="quick-view-price">
              <span className="current-price">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </span>

              {compareAt != null && compareAt > product.price && (
                <span className="original-price">
                  ₹{Number(compareAt).toLocaleString("en-IN")}
                </span>
              )}

              {product.discountPercentage > 0 && (
                <span className="discount-badge">
                  {product.discountPercentage}% OFF
                </span>
              )}
            </div>

            <p className="quick-view-description">{description}</p>

            {colors.length > 0 && (
              <div className="quick-view-color">
                <p>
                  <strong>Color:</strong> {selectedColor}
                </p>

                <div className="color-options">
                  {colors.map((color, colorIndex) => {
                    const isDisabled = Boolean(
                      color.disabled || color.stock === 0,
                    );
                    return (
                      <button
                        key={`${color.name}-${color.hex}-${colorIndex}`}
                        type="button"
                        disabled={isDisabled}
                        className={`color-option ${
                          selectedColor === color.name ? "active" : ""
                        } ${isDisabled ? "disabled" : ""}`}
                        style={{ backgroundColor: color.hex }}
                        onClick={() => {
                          setSelectedColor(color.name);
                          onColorChange?.(product.id, color.hex, colorIndex);
                          if (images.length > 0) {
                            setImageIdx(colorIndex % images.length);
                          }
                        }}
                        aria-label={
                          isDisabled
                            ? `${color.name} (Unavailable)`
                            : color.name
                        }
                        aria-pressed={selectedColor === color.name}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {sizes.length > 0 && (
              <div className="quick-view-size">
                <p>
                  <strong>Size:</strong> {selectedSize}
                </p>

                <div
                  className="size-options"
                  role="group"
                  aria-label="Select size"
                >
                  {sizes.map((size) => {
                    const label = typeof size === "string" ? size : size.label;
                    const disabled =
                      typeof size === "object"
                        ? Boolean(size.disabled || size.stock === 0)
                        : false;

                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={disabled}
                        className={`size-option ${
                          selectedSize === label ? "active" : ""
                        }`}
                        onClick={() => setSelectedSize(label)}
                        aria-pressed={selectedSize === label}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="quick-view-quantity">
              <p>
                <strong>Quantity</strong>
              </p>

              <div className="quantity-controls">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      stock > 0 ? Math.min(stock, prev + 1) : prev + 1,
                    )
                  }
                  disabled={!isInStock || (stock > 0 && quantity >= stock)}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <p className="quick-view-stock">
              {isInStock ? `${stock} items available` : "Out of stock"}
            </p>

            <div className="quick-view-actions">
              <button
                type="button"
                className="quick-view-add-button"
                onClick={handleAddToCart}
                disabled={!isInStock}
              >
                Add to Cart
              </button>

              {onBuyNow && (
                <button
                  type="button"
                  className="quick-view-buy-button"
                  onClick={handleBuyNow}
                  disabled={!isInStock}
                >
                  Buy It Now
                </button>
              )}
            </div>

            <div className="quick-view-accordions">
              <QuickViewAccordion
                id="shipping"
                question="How long will it take to get my order?"
                answer="Orders dispatch within 24–48 hours and arrive in 3–6 business days."
                isOpen={openFaq === "shipping"}
                onToggle={toggleFaq}
              />
              <QuickViewAccordion
                id="returns"
                question="Can I return or exchange this item?"
                answer={`Returns and exchanges are available within ${
                  product.specifications?.warranty ?? "30 days"
                } on unused items with original tags.`}
                isOpen={openFaq === "returns"}
                onToggle={toggleFaq}
              />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ProductQuickViewModal;